// GENERATED FILE. Edit src/game-bootstrap.js and src/runtime/, then run npm run build.

import {SAVE_KEY, loadProfile, hudPreferences} from './systems/profile.js?v=29';
import {ascensions,evolutionStep} from './data/ascension.js?v=16';
import {coreIconInfo, coreDetails} from './data/coreGuide.js?v=30';
import {coreTactics} from './data/coreTactics.js?v=19';
import {createCombatPixels} from './render/effects/combatPixels.js';
import {createDamageLabels} from './render/effects/damageLabels.js?v=2';
import {drawParticleBatches} from './render/effects/particles.js?v=2';
import {createStarChart} from './ui/starChart.js?v=5';
import {positionHollowSun,advanceHollowSun} from './modes/hollowSun.js?v=3';
import {loadSun,releaseSun,drawHollowSun,drawJets,drawSunCollapse} from './render/world/hollowSunArt.js?v=4';
import {drawPrismFlight} from './render/cores/auralis/daybreakFx.js?v=17';
import {drawCorvusEffect,drawRavenBrand} from './render/cores/corvusFx.js?v=18';
import {drawCorvusPose} from './render/cores/corvusArt.js?v=11';
import {drawFrostWard} from './render/cores/frostFx.js?v=12';
import {drawIceBurst,drawIceStatus,frostRadius} from './render/effects/castArts.js?v=18';
import {drawDash} from './render/effects/elementFx.js?v=11';
import {drawCrimsonImpact,drawBleed,drawBloodGuard,drawBloodHost} from './render/cores/crimson/crimsonFx.js?v=7';
import {drawFlashArc,drawShockCage} from './render/cores/flash/flashFx.js?v=2';
import {approachPoint, fleetSlots, restoreFleet, followAxis, panPoint, panGroup} from './systems/sector.js';
import {createOrbitalScenery} from './render/world/orbitalScenery.js?v=9';
import {drawMinimap, drawHazard, drawSectorSky, drawHorizonRings, drawGlobe, drawPlanetWeather, drawAtmosphere} from './render/world/sectorArt.js?v=5';
import { createMovement, movementKey, flyToPortal } from './systems/controls.js?v=9';
import {coreStatuses,paintStatusHud,statusPanel,resumeStatusClocks,createBossBuffs,createBossDebuffs,bossBuffEntries} from './ui/coreStatuses.js?v=14';
import {elementLabel} from './ui/elementSymbols.js?v=3';
import {createIconSet} from './ui/icons.js?v=72';
import { createGameAudio } from './audio/audio.js?v=6';
import { buildCrystalSprites, drawLightCrystals, drawFinaleCharge } from './render/cores/auralis/auralisArt.js?v=16';
import {advanceCrystalFlight,trackAuralisTarget} from './abilities/auralisCrystal.js?v=3';
import { preloadCoreMedia, coreCue } from './render/coreMedia.js?v=60';
import { evolutionTier, aetherScale, coreArtForTier, drawCrest, paintEvolution } from './render/evolutionArt.js?v=50';
import { SignatureFx, drawSignatureWake } from './render/effects/signatureFx.js?v=48';
import {drawPrismAllies} from './render/cores/prism/prismFx.js?v=31';
import {paintSprite,spriteLost} from './render/spriteCache.js';
import {paintFieldUnit,buildFleetArt,flashHull,paleHull} from './render/entities/enemyArt.js?v=9';
import {drawSalvoCharge,drawPatrolAttack,drawHostileShot,drawHostileImpact} from './render/entities/hostileArt.js?v=2';
import {drawTitanPlate} from './render/entities/titanArt.js?v=6';
import {titans,campaignTitan,advanceTitan} from './modes/titans.js?v=5';
import {impactAngle,pushOnHit,stepImpact,shotContact,incomingShot} from './systems/impact.js?v=2';
import {dashForms,drawDashEffect} from './systems/dashForms.js?v=12';
import {finishShot,finishBolt,finishVine,finishCast} from './render/effects/evolvedArt.js?v=1';
import { projectileCore, CombatVisuals, buildGlows, arenaCursor } from './render/combatVisuals.js?v=61';
import { buildAbilitySprites, abilityExtent, drawAbilities, drawSunFace, emberRadius } from './render/abilitySprites.js?v=60';
import {buildNatureSummons,drawNatureSummons} from './render/cores/natureSummons.js';
import {buildCompanionSprites, drawCompanionAura, drawCompanionEffects, drawDelusionTags, drawSirenFallback} from './render/entities/companionSprites.js?v=10';
import {buildWell, combatStrip, drawFrame, frameNumber} from './render/pixelSprites.js?v=51';
import { arenaSize, canvasSize, mazeCellSize, reflowArena, uiZoom, isCodexState, shouldSimulate, shouldPaint } from './systems/framePolicy.js?v=8';
import { worlds, tutorialWorld, terminus } from './data/worlds.js?v=22';
import { cores, elements } from './data/cores.js?v=19';
import {signals,signalOptions,nextSignal,decideSignal,signalEnding} from './data/signals.js?v=2';
import {specialists,patrolPool,claimHusk,phaseOut,moveSpecialist} from './modes/patrols.js?v=1';
import {enemyArmor,singularityArmor,enemyDefense,ravenBrandStacks,restoreCoreArmor} from './systems/armor.js?v=2';
import { perkDescriptions, PERKCODEXDATA, PERK_MAX_RANK, PERK_RARITY, newPerks, perkByTitle, coreRelics, relicByTitle, normalizeRelicLabel, syncCoreRelics } from './data/perks.js?v=21';
import {perkOwner, supportsPerk, drawPerks, grantPerk, perkStat, tickPerkTimers, secondWindHeal, survivalXP, boostAttackRate, killEnergy, attractXP} from './systems/perkRules.js?v=6';
import { pointSegmentDistance } from './utils/geometry.js';
import { createRicochetSystem } from './systems/ricochet.js?v=1';
import { worldIntroScenes, worldOutroScenes, inRunCommsScenes, allStoryScenes, corporateMemos, campaignInterludes, campaignConvergenceScene, withEvidence, bossArrival, loreRecovery, survivalEncounter } from './data/story.js?v=27';
import { paintStoryShot } from './render/storyCinema.js?v=7';
import { createRunBanter } from './systems/banter.js?v=2';
import { createBanterHud } from './ui/banter.js?v=1';
import { createNarrativeSystem } from './systems/narrative.js?v=10';
import { PRISM_SUMMON_IDS, activePrismSummons, getElementalSummonCount, getUltimateMasteryRank } from './abilities/ultimateScaling.js?v=2';
import { getPrimaryAttackTarget as selectPrimaryAttackTarget } from './abilities/targeting.js?v=5';
import { fireCinderBarrage, guideCinderFireball } from './abilities/autoAttacks/cinder.js?v=2';
import { getProjectileDamageMultiplier } from './abilities/autoAttacks/projectiles.js';
import { executeAutoAttack } from './abilities/autoAttacks/execute.js?v=16';
import {nextAetherBeam,inAetherBeam} from './abilities/autoAttacks/nova.js?v=5';
import {makeEventideShards} from './render/cores/aether/eventideArt.js?v=2';
import {createRendLabels} from './render/cores/aether/rend.js?v=1';
import {drawPortalBeam} from './render/cores/aether/aetherRifts.js?v=2';
import {routeChoices,routeTier,threatNames,campaignRules} from './modes/routes.js?v=7';
import {layoutStation,drawStation,stationDockAt,nearDock} from './render/world/stationArt.js?v=5';
import {layoutRoutes,drawRoutePortals,routeHit} from './render/world/routeArt.js?v=6';
import {survivalKey,waveSeconds,shopSeconds,firstMarketAt,waveAt,clockText,survivalScore,survivalFragments,eventNames,newSurvival,pressure,survivalVolley,creditKill,
 nextEncounter,eventPoint,encounterRules,advanceHazard,bossInterval,nextBoss,advanceBoss,updateEvent,canTrade,recordSurvival,readSurvival,packArena,unpackArena,survivalXPRequired} from './modes/survival.js?v=12';
import {drawSurvivalEvent,drawBossWarning} from './render/world/survivalArt.js?v=5';
import {createDrill,trainingChapters,trainingTargets,completedChapters,completeChapter} from './modes/training.js?v=24';
import {rankCosts, rankUp, shardWeights} from './systems/coreRanks.js?v=2';
import {buyDeliveries, chartCourse, courseItems, courseTarget, deliveryPreview, deliveryCost, deliveryRates, pityLimit} from './systems/deliveries.js?v=26';
import { BASE_ATK, applyVoidWeaponStats, getVoidWeapon, getOwnedVoidWeapons, equipVoidWeapon, unequipVoidWeapon, getVoidWeaponBonuses, normalizeVoidWeaponSave, refineVoidWeapon, MAX_VOID_WEAPON_REFINEMENT, resolveVoidWeaponMilestoneReward } from './systems/voidWeapons.js?v=31';
import { voidWeapons } from './data/voidWeapons.js?v=11';
import { companions } from './data/companions.js?v=8';
import { getCompanion, getOwnedCompanions, equipCompanion, unequipCompanion, normalizeCompanionSave, unlockCompanionSystemAfterClear, MAX_COMPANION_COPIES, createCompanionCombatState, getCompanionDamageAmplification, isCompanionExecuteTarget, getCompanionExecutionDamage } from './systems/companions.js?v=8';

window.__voidLoaderMedia?.(0);
const coreMedia = await preloadCoreMedia({
 signatures: document.getElementById('signatureAtlas').href,
 sounds: document.getElementById('coreSounds').href,
 effects: document.getElementById('combatAtlas').href,
 perks: document.getElementById('perkAtlas').href,
 abilities: document.getElementById('abilityAtlas').href,
 casts: document.getElementById('castAtlas').href,
 hazards: document.getElementById('hazardAtlas').href,
 drones: document.getElementById('droneAtlas').href,
 items: document.getElementById('itemAtlas').href,
 equipment: document.getElementById('equipmentAtlas').href,
 icons: document.getElementById('iconAtlas').href,
 bosses: document.getElementById('bossAtlas').href,
 worlds: document.getElementById('worldAtlas').href,
 horizon: document.getElementById('titleArt').href
},window.__voidLoaderMedia);

(()=>{
'use strict';
const c=document.getElementById('game'),ctx=c.getContext('2d');
const $=id=>document.getElementById(id);
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const combatVisuals=new CombatVisuals(coreMedia.effects,buildGlows([...cores,...companions]));
coreMedia.signatures.register('nova',()=>makeEventideShards(document));
const signatures=new SignatureFx(coreMedia.signatures,combatVisuals);
const {icon,itemIcon,perkIcon,abilityIcon,evolutionIcon,drawIcon}=createIconSet(coreMedia);
let W,H,canvasDirty=true,uiScale=1;

function resizeGameCanvas(){
 const viewportWidth=Math.max(1,window.innerWidth),viewportHeight=Math.max(1,window.innerHeight);
 const {width,height}=arenaSize(viewportWidth,viewportHeight);
 const size=canvasSize(viewportWidth,viewportHeight,window.devicePixelRatio);
 if(W===width&&H===height&&c.width===size.width&&c.height===size.height)return;
 W=width;
 H=height;
 if(c.width!==size.width)c.width=size.width;
 if(c.height!==size.height)c.height=size.height;
 restoreGameCanvas();
}
function restoreGameCanvas(){
 ctx.setTransform(c.width/W,0,0,c.height/H,0,0);
 ctx.imageSmoothingEnabled=false;
 canvasDirty=true;
}
c.addEventListener('contextrestored',restoreGameCanvas);
resizeGameCanvas();

const audio=createGameAudio({
 sounds:coreMedia.sounds, coreCue,
 preferences:()=>saveData,
 scene:()=>({world:currentWorld,state,roomType})
});
const {sfx,playCoreSound}=audio;
const movement=createMovement(parkFlightStick);
const camera={x:0,y:0};
let station=null;
let selectedPortal=null,hoveredPortal=null;
let state='start',portalTransition=null,roomTransition=null,pausedFrom='playing',player,bullets=[],lasers=[],lightningArcs=[],enemyShots=[],enemies=[],particles=[],damageTexts=[],xpDrops=[],stars=[],room=1,cleared=0,kills=0,energy=0,shards=0,roomTime=0,spawnTimer=0,collapseTimer=0,collapseAge=0,blackHole=null,portals=[],build=[],core=null,element=null,toastTimer=0,toastPriority=0,last=0,dash=0,dashCooldown=0,dashTrails=[],shootCd=0,run=1,shopVisits=0,ultFx=[],skillMissiles=[],natureDrones=[],elementalSummons=[],skillFx=[],featherTraps=[],remielleFeathersSpawnedThisRoom=0,ultLevel=0,level=1,xp=0,xpNext=30,levelUpsPending=0,coreEvolutionQueue=[],pendingPortalReveal=false,pendingWorldComplete=false,stageXpEarned=0,stageXpCap=24,roomPlan=[],roomType='singularity',roomObjective={},escortRoute=null,objectiveNodes=[],keyNodes=[],keyMaze=null,challengeModifier=null,environmentHazards=[],hazardSpawnTimer=3.5,hazardHitCooldown=0,roomKills=0,defenseShip=null,cargoRoute=null,objectiveClearing=false,pendingCoreSkill=false,clearFxType='singularity';let rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let roomCombatStats={damageDealt:0,healingReceived:0,damageReceived:0,companionDamageDealt:0,companionHealing:0,companionShieldAbsorbed:0,companionDamagePrevented:0,companionExecutions:0,companionBarrierGranted:0};let companionCombatState=createCompanionCombatState();

const GAME_VERSION="0.8.60";

const PATCH_NOTES = [
  {
    "version": "0.8.60",
    "date": "2027-01-02",
    "title": "Smoother Deployment",
    "changes": [
      "Your selected core now prepares its animation and combat effects while the sector loads. New forms can appear one pose at a time during a fight.",
      "Finished titan encounters release their graphics, keeping less in memory during long Survival runs.",
      "Large displays use a smaller drawing buffer while keeping the same field of view. On touchscreens, pulling down at the top of a menu no longer requests a page refresh in supported browsers."
    ]
  },
  {
    "version": "0.8.59",
    "date": "2027-01-02",
    "title": "Beacon Control",
    "changes": [
      "Hold each beacon for 3 seconds in Beacon Control, down from 9. Keep enemies away while you capture it."
    ]
  },
  {
    "version": "0.8.58",
    "date": "2027-01-02",
    "title": "Blue Lightning",
    "changes": [
      "Flash’s enhanced basic attacks now use the same bolt, trail and impact animation as normal attacks, recolored light blue.",
      "A full charge now boosts the entire basic attack, including Side Cannons and ricochets. Each side bolt also gets 2 extra jumps.",
      "Thunderfield strikes and jumps are light blue. The main bolt is 25% wider, with no change to damage or reach."
    ]
  },
  {
    "version": "0.8.57",
    "date": "2027-01-02",
    "title": "Charged Bolt",
    "changes": [
      "Move to charge Flash’s next basic attack. At full charge, the bolt and its jumps deal 40% more damage. It can jump to 2 extra enemies, even with all chain upgrades.",
      "Watch for the white bar and two gold sparks. A blue strand follows the charged bolt as it jumps. Dash conductors still give two free relays each."
    ]
  },
  {
    "version": "0.8.56",
    "date": "2027-01-02",
    "title": "Chain Lightning",
    "changes": [
      "From level 5, Flash leaves a conductor at the start of each dash for 6s. Each of its two lights gives a bolt a free relay. Bolts can cross a gap and keep their remaining jumps, or relay once they reach the jump limit.",
      "Each Thunderfield strike jumps from target to target up to twice. Each jump deals 48% of the first hit’s damage.",
      "The Singularity warns you to stay outside its danger ring."
    ]
  },
  {
    "version": "0.8.55",
    "date": "2027-01-02",
    "title": "Crescent Moon",
    "changes": [
      "Corvus charges Nevermore with two thin violet arcs. A small crescent above the ship fades just before the final sweep. Watch the new cast in the Codex.",
      "Ability, perk and equipment descriptions now use combat ranges and blast sizes. For Corvus, white diamonds under the target mark the scythe’s edge."
    ]
  },
  {
    "version": "0.8.55",
    "date": "2027-01-02",
    "title": "Split Amethyst",
    "changes": [
      "A four-point rift now shines through Corvus’s amethyst in all five forms. Fine scale patterns catch the light on the crescent edges.",
      "Vipers appear as violet shards with curving trails. Nevermore opens an eclipse above the pilot, leaving incoming shots visible."
    ]
  },
  {
    "version": "0.8.54",
    "date": "2027-01-02",
    "title": "Rift Serpent",
    "changes": [
      "A viper coils around the rift in Corvus’s amethyst. Each evolution adds gilded scales, orbiting fragments or a brighter crown.",
      "Watch the gold arc on Serpent’s Veil for the counter window. Violet fangs above a target show its Brand stacks. Nevermore calls a crowned serpent through the split.",
      "The Codex, training and story now follow the Rift Brood. Existing builds keep their perk ranks, paths and combat values."
    ]
  },
  {
    "version": "0.8.53",
    "date": "2027-01-02",
    "title": "Field Guide",
    "changes": [
      "Patrols and bosses now show their attack patterns, counters, locations and base defense together. Enemy icons stay in the roster, and attack previews are gone.",
      "Long names have more room, and the roster uses the Codex scrollbar."
    ]
  },
  {
    "version": "0.8.53",
    "date": "2027-01-02",
    "title": "Read the Volley",
    "changes": [
      "Each titan has a distinct charge and projectile. Watch venom gather at the Basilisk’s fangs, feathers ignite across the Seraph’s wings and ice form along the Monarch’s firing line.",
      "Patrols show new attack cues, from a rammer’s rush to the Mimic’s pounce. Sector wells fire hollow cores, and the Hollow Sun’s jets carry ripples inside the beam.",
      "The Codex Field Guide demonstrates all 13 patrol roles and 21 boss entries, including the Pale Terminus variants. Only the selected entry animates. Reduced motion shows a still pose.",
      "Damage, firing intervals, shot speeds and hitboxes are unchanged."
    ]
  }
];

// Combat events for exclusive perks. Counters live on the pilot so pausing
// and saving preserve progress. Secondary hits use tags, never fake shots.
function relicState(){
  return player.relicState??={};
}

function relicPulse(origin,radius,power,color,tag){
  ultFx.push({type:'shockwave',x:origin.x,y:origin.y,r:4,maxR:radius,life:.3,max:.3,color});
  burst(origin.x,origin.y,color,9);
  const damage=player.damage*power;
  for(const e of enemies){
    if(e.hp>0&&dist(origin,e)<=radius)applyDamage(e,damage,color,false,tag);
  }
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius){
    applyDamage(blackHole,damage,color,false,tag);
  }
}

function igniteFromRelic(e){
  e.burn=Math.max(e.burn||0,3);
  e.burnDps=Math.max(e.burnDps||0,8*(player.burnMult||1));
  burst(e.x,e.y,'#ff934a',5);
}

function burningFireball(e){
  if(!(e.burn>0))return;
  if(player.crownOfCinders&&e.lastHitWasCrit)e.burnStacks=Math.max(e.burnStacks||0,2);
  if(!player.kindledEngine)return;
  const state=relicState();
  state.embers=((state.embers||0)+1)%4;
  if(state.embers===0)relicPulse(e,72,.5*player.kindledEngine,'#ff9c65','KINDLED ENGINE');
}

function arrowChill(e){
  const state=relicState();
  let stacks=1;
  if(player.crystalResonance){
    state.arrows=((state.arrows||0)+1)%3;
    if(!state.arrows)stacks+=player.crystalResonance;
  }
  e.frostStacks=(e.frostStacks||0)+stacks;
  e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
  e.iced=true;
  if(e.frostStacks<5)return false;
  e.frostStacks=0;
  const fresh=!(e.frozen>0);
  e.frozen=Math.max(e.frozen||0,1.25);
  e.slow=Math.max(e.slow,1.25);
  if(fresh){
    if(player.rimePlating)state.rime=true;
    if(player.blueHour&&!(state.blueCd>0)){
      state.blueCd=1;
      addEnergy(2*player.blueHour);
    }
  }
  return true;
}

function freezeWard(){
  for(const e of enemies){
    if(e.hp<=0||dist(player,e)>120)continue;
    e.frozen=Math.max(e.frozen||0,2);
    e.slow=Math.max(e.slow||0,2);
    e.iced=true;
  }
  skillFx.push({type:'frostPulse',x:player.x,y:player.y,radius:120,life:.4,max:.4,color:'#98f3ff'});
}

function relicProtection(amount){
  const state=player.relicState;
  if(!state||amount<=0)return amount;
  if(core.id==='elemental'&&player.chromaticShell&&state.shell&&player.elementalEmpowerTimer>0){
    state.shell=false;
    burst(player.x,player.y,'#ff8bde',14);
    player.inv=Math.max(player.inv||0,.25);
    return 0;
  }
  if(core.id==='frost'&&player.rimePlating&&state.rime){
    state.rime=false;
    burst(player.x,player.y,'#adfaff',6);
    return amount*(1-.15*player.rimePlating);
  }
  if(core.id==='nature'&&player.pollenArmor&&state.pollen){
    state.pollen=false;
    burst(player.x,player.y,'#aaff8b',6);
    return amount*(1-.12*player.pollenArmor);
  }
  return amount;
}

function applyBladeBleed(e,stacks){
  e.bleedStacks=Math.min(3,(e.bleedStacks||0)+stacks);
  e.bleedDuration=3;
  e.bleedDps=Math.max(e.bleedDps||0,player.damage*.26);
  if(!(e.bleedTick>0))e.bleedTick=.5;
}

function tickBladeBleed(e,dt){
  e.bleedDuration=Math.max(0,e.bleedDuration-dt);
  const frenzy=player.vengeanceBloodFrenzy&&player.hp<player.maxHp*.5;
  e.bleedTick=(e.bleedTick??.5)-dt*(frenzy?2:1);
  if(e.bleedTick<=0){
    const damage=(e.bleedDps||0)*.5*Math.max(1,e.bleedStacks||1);
    if(damage>0&&e.hp>0){
      applyDamage(e,damage,'#ff304f',false,'BLEED');
      burst(e.x,e.y,'#ff304f',10);
      burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);
    }
    e.bleedTick+=.5;
  }
  if(!e.bleedDuration){e.bleedStacks=0;e.bleedDps=0;}
}

function crimsonBladeHit(e){
  applyBladeBleed(e,player.redlineInstinct&&player.hp<player.maxHp*.5?2:1);
  if(player.ironOath&&e.bleedStacks===3&&!(relicState().oathCd>0)){
    relicState().oathCd=1;
    grantCombatShield(3*player.ironOath);
    burst(player.x,player.y,'#ff8391',4);
  }
}

function onRelicKill(e){
  if(core.id==='ember'&&player.ignitionCascade&&e.burn>0){
    const state=relicState();
    state.ignitions=((state.ignitions||0)+1)%3;
    if(!state.ignitions){
      const targets=enemies.filter(t=>t!==e&&t.hp>0&&dist(t,e)<=140);
      targets.sort((a,b)=>dist(a,e)-dist(b,e));
      for(const t of targets.slice(0,3))igniteFromRelic(t);
    }
  }
  if(core.id==='frost'&&e.frozen>0){
    if(player.frostGlacierHeart)player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-2);
    if(player.shardstorm)relicPulse(e,90,1.1,'#b9fbff','SHARDSTORM');
  }
  if(core.id==='vengeance'&&player.bloodMoon&&e.bleedDuration>0){
    for(const t of enemies){
      if(t===e||t.hp<=0||dist(e,t)>90)continue;
      applyBladeBleed(t,2);
      burst(t.x,t.y,'#ff526b',4);
    }
  }
}

function onRelicDash(x,y){
  if(core.id==='nature'&&player.natureCanopy){
    for(const d of natureDrones){
      if(d.hp<=0||d.hp>=d.maxHp)continue;
      d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.2);
      burst(d.x,d.y,'#96ffe2',6);
    }
  }else if(core.id==='flash'&&player.liveWire){
    const t=nearestRelicTarget(player,170);
    if(!t)return;
    addLightningArc(player,t,'shock');
    applyDamage(t,player.damage*1.2,'#fff399',false,'LIVE WIRE');
    if(t!==blackHole)t.stunned=Math.max(t.stunned||0,.6);
  }else if(core.id==='frost'&&player.winterPulse){
    relicPulse(player,90,.6*player.winterPulse,'#91eaff','WINTER PULSE');
    for(const e of enemies){
      if(e.hp<=0||dist(player,e)>90)continue;
      if(e.slow>0)e.frozen=Math.max(e.frozen||0,1);
      e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
      e.iced=true;
    }
  }else if((core.id==='ember'&&player.scorchingWake)||(core.id==='vengeance'&&player.vengeanceCrimsonMomentum)){
    for(const e of enemies){
      if(e.hp<=0||pointSegmentDistance(e.x,e.y,x,y,player.x,player.y)>player.r+e.r)continue;
      if(core.id==='ember'){
        igniteFromRelic(e);
        applyDamage(e,player.damage*.65*player.scorchingWake,'#ff9245',false,'SCORCHING WAKE');
      }else if(e.bleedDuration>0){
        applyDamage(e,player.damage*1.2,'#ff536e',false,'CRIMSON MOMENTUM');
        grantCombatShield(5);
      }
    }
  }
}

function nearestRelicTarget(origin,range){
  let next=null;
  for(const e of enemies){
    if(e===origin||e.hp<=0||e.inactive||e.delusion>0)continue;
    const distance=dist(origin,e);
    if(distance<=range){next=e;range=distance;}
  }
  if(blackHole&&blackHole!==origin&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,origin)<=range)next=blackHole;
  return next;
}

function echoLumox(origin){
  const target=nearestRelicTarget(origin,220)||origin;
  if(target.hp<=0)return;
  burst(target.x,target.y,'#ffb5e2',6);
  applyDamage(target,player.damage*.35*player.coreResonance,'#ffc3eb',false,'LUMOX ECHO');
}

// Build labels are shared by level-ups, stations, field markets and saves.
// A rank-up improves the original perk but never counts as a second perk.
function equippedExclusives(){
  const names=new Set();
  for(const label of build){
    const key=normalizeRelicLabel(label);
    if(PERK_MAX_RANK[key]&&perkOwner(key)===core.id)names.add(key);
  }
  return names;
}

function dashEffect(id,target,radius,boost=false,origin=null){
  const life=boost ? .46 : .34;
  skillFx.push({
    type:'dashEffect',
    id,
    x:target.x,
    y:target.y,
    life,
    max:life,
    radius,
    boost,
    color:dashForms[id]?.color||'#ffdf92',
    dx:origin?origin.x-target.x:0,
    dy:origin?origin.y-target.y:0
  });
}

function interceptShots(x,y){
  let count=0;
  for(const shot of enemyShots){
    if(shot.life<=0||pointSegmentDistance(shot.x,shot.y,x,y,player.x,player.y)>shot.r+player.r)continue;
    shot.life=0;
    if(++count<=4)dashEffect('guard',shot,19);
  }
  if(count){
    addEnergy(4);
    sfx('intercept');
  }
}

function castDashForm(){
  const owned=equippedExclusives(),id=core.id,form=dashForms[id];
  if(!form||!owned.size)return;
  const boost=owned.size>=3;
  const pool=enemies.filter(e=>e.hp>0&&!e.inactive);
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0)pool.push(blackHole);
  const near=pool.filter(e=>dist(e,player)<=form.radius).sort((a,b)=>dist(player,a)-dist(player,b));
  const strike=(e,power)=>applyDamage(e,player.damage*power,form.color,false,form.name);
  const link=e=>dashEffect(id,e,22,boost,player);
  dashEffect(id,player,Math.min(form.radius,76),boost);
  switch(id){
  case 'ember':
  for(const e of near.slice(0,3)){
    if(e.hp<=0)continue;
    const lit=e.burn>0;
    igniteFromRelic(e);
    link(e);
    if(boost&&lit)relicPulse(e,60,.55,form.color,'FIREBRAND');
  }
  break;
  case 'frost':
  for(const e of near){
    const chilled=e.slow>0||e.frostStacks>0||e.frozen>0;
    e.slow=Math.max(e.slow||0,1.6);
    e.iced=true;
    e.frostStacks=(e.frostStacks||0)+2;
    if(e.frostStacks>=5||(boost&&chilled)){
      e.frozen=Math.max(e.frozen||0,1.2);
      e.frostStacks=0;
      if(boost&&player.rimePlating)relicState().rime=true;
    }
  }
  break;
  case 'flash':{
    let from=player;
    for(let i=0;i<(boost?4:2);i++){
      const next=pool.filter(e=>e.hp>0&&dist(e,from)<=form.radius).sort((a,b)=>dist(from,a)-dist(from,b))[0];
      if(!next)break;
      pool.splice(pool.indexOf(next),1);
      addLightningArc(from,next,'shock');
      strike(next,.65);
      if(boost&&next!==blackHole)next.stunned=Math.max(next.stunned||0,.5);
      from=next;
    }
    break;
  }
  case 'nature':
  for(const e of near.slice(0,2)){
    e.vineBound=Math.max(e.vineBound||0,2);
    link(e);
    if(boost){
      if(e!==blackHole)e.rooted=Math.max(e.rooted||0,2);
      for(const d of natureDrones)if(d.hp>0)d.hp=Math.min(d.maxHp,d.hp+.1*d.maxHp);
    }
  }
  break;
  case 'elemental':{
    const target=near[0];
    if(!target)break;
    // Prefer missing marks, then refresh the oldest. Don't fire a duplicate
    // when all four elements are already active.
    const time=spec=>target.elementalEffects?.[spec.name]||0;
    const order=[...ELEMENTAL_CORE_ELEMENTS].sort((a,b)=>time(a)-time(b));
    link(target);
    for(const spec of order.slice(0,boost?2:1)){
      applyElementalStrike(target,spec.name,player.damage*.6,false,'SPLIT SPECTRUM');
    }
    break;
  }
  case 'vengeance':{
    let bleeding=0;
    for(const e of near){
      if(e.bleedDuration>0)bleeding++;
      applyBladeBleed(e,1);
      strike(e,.5);
    }
    if(boost&&bleeding)grantVengeanceShield(4*Math.min(3,bleeding));
    break;
  }
  case 'remielle':
  if(player.auralisTailwind)player.skillCooldown=Math.max(0,player.skillCooldown-1);
  for(const e of near.slice(0,boost?3:2)){
    if(e.hp<=0)continue;
    link(e);
    applyLumineBuildup(e,boost?2:1);
  }
  break;
  case 'nova':
  for(const e of near){
    if(e!==blackHole&&!e.isBoss&&!e.isMiniBoss&&!e.telegraph&&!e.chargeTime&&!e.chargeWindup&&!e.rooted&&!e.frozen&&!e.vineBound&&roomType!=='lockdown'){
      const distance=dist(e,player);
      const pull=Math.min(36,Math.max(0,distance-player.r-e.r-15))/Math.max(1,distance);
      e.x+=(player.x-e.x)*pull;
      e.y+=(player.y-e.y)*pull;
    }
    if(boost&&e!==blackHole)e.slow=Math.max(e.slow||0,1.5);
    applyRend(e,boost?2:1);
  }
  break;
  }
}


let combatStatsDirty = true;
function recordCombatMetric(key,amount){
  if(!Object.prototype.hasOwnProperty.call(roomCombatStats,key)||!Number.isFinite(amount)||amount<=0)return;
  roomCombatStats[key]+=amount;
  combatStatsDirty=true;
}

const CORE_TARGET_RANGE=440,RICOCHET_LINK_RANGE=160;
const ELEMENTAL_CORE_ELEMENTS=[{name:'FIRE',color:'#ff4358'},{name:'FROST',color:'#52dcff'},{name:'LIGHTNING',color:'#ffe66d'},{name:'NATURE',color:'#65ed83'}];

function withinCoreRange(a,b,range=CORE_TARGET_RANGE){return !!(a&&b)&&dist(a,b)<=range;}

const FLASH_BLUE='#86dcff';
function addLightningArc(a,b,kind){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
  const steps=Math.max(4,Math.min(8,Math.round(len/24))),pts=[{x:a.x,y:a.y}];
  for(let i=1;i<steps;i++){
    const t=i/steps,offset=(Math.random()-.5)*Math.min(34,len*.18);
    pts.push({x:a.x+dx*t+px*offset,y:a.y+dy*t+py*offset});
  }
  pts.push({x:b.x,y:b.y});
  const life=kind==='thunder' ? .36 : kind==='shock' ? .32 : (kind==='chain'||kind==='thunderChain') ? .26 : .19;
  lightningArcs.push({pts,kind,life,maxLife:life});
}

function triggerChainAttack(source,damage){
  let from=source;
  const hit=new Set([source]);
  const isFlash=core?.id==='flash';
  const criticalCascade=isFlash&&!!source?.lastHitWasCrit;
  const inRange=d=>isFlash?d<=200:d<RICOCHET_LINK_RANGE;
  const chainCount=isFlash?Math.min(5,Math.max(3,3+(player?.flashChainBonus||0)+(criticalCascade?(player?.flashCritChainTargets||0):0))):(player?.chainLightning||0);
  for(let i=0;i<chainCount;i++){
    const candidates=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&!hit.has(o)&&withinCoreRange(player,o)&&inRange(dist(o,from)));
    if(isFlash&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&!hit.has(blackHole)&&withinCoreRange(player,blackHole)&&inRange(dist(blackHole,from)))candidates.push(blackHole);
    const next=candidates.sort((a,b)=>dist(a,from)-dist(b,from))[0];
    if(!next)break;
    addLightningArc(from,next);
    if(isFlash)next.flashUltVulnerabilityUntil=performance.now()+6000;
    applyDamage(next,damage*(isFlash?0.72:0.55)*(isFlash?(player?.flashChainPower||1)*(criticalCascade?1+(player?.flashCritChainBonus||0):1):1),'#ffe875',true,'CHAIN');
    burst(next.x,next.y,'#ffe875',7);
    hit.add(next);
    from=next;
  }
}



function getPriorityTarget(origin,maxRange=Infinity,excluded=[]){
  const marked=enemies.find(e=>e.huntMark&&e.hp>0&&!e.inactive&&!(e.delusion>0)&&!excluded.includes(e)&&dist(origin,e)<=maxRange);
  if(marked)return marked;
  if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&!excluded.includes(blackHole)&&dist(origin,blackHole)<=maxRange)return blackHole;
  let objective=null,objectiveDistance=Infinity,target=null,best=maxRange;
  for(const e of enemies){
    if(!e||e.hp<=0||e.inactive||e.delusion>0||excluded.includes(e))continue;
    const d=dist(origin,e);
    if(d>maxRange)continue;
    if(e.isMiniBoss||e.isFinalBoss||e.isBoss||e.role==='miniboss'||e.role==='boss'){if(d<objectiveDistance){objectiveDistance=d;objective=e;}}else if(d<=best){best=d;target=e;}
  }
  return objective||target;
}

function nearestTarget(maxRange=Infinity){return getPriorityTarget(player,maxRange)}

function getPrimaryAttackTarget(aim=null){
  return selectPrimaryAttackTarget({player,core,coreTargetRange:CORE_TARGET_RANGE,nearestTarget,aim,enemies,blackHole});
}

function drawPrimaryTargetIndicator(target){
  if(!target)return;
  const now=reducedMotion.matches?0:performance.now();
  const manual=saveData.attackMode==='lmb',prism=core?.id==='elemental';
  const pulse=.5+.5*Math.sin(now*.006),radius=(target.r||10)+14+pulse*1.2;
  const accent=core?.color||'#72f6ff';
  ctx.save();
  ctx.translate(target.x,target.y);
  ctx.globalAlpha=.95;
  // Give the four arcs one shadow pass unless each needs a distinct hue.
  ctx.beginPath();
  for(let i=0;i<4;i++){
    const start=i*Math.PI/2+.32;
    ctx.moveTo(radius*Math.cos(start),radius*Math.sin(start));
    ctx.arc(0,0,radius,start,(i+1)*Math.PI/2-.32);
    if(!prism&&i<3)continue;
    const color=prism?rainbowCoreColor(i*90+now*.04):accent;
    if(manual){
      // Keep the selected target legible through bright beams and boss warnings.
      ctx.lineWidth=5;
      ctx.shadowBlur=0;
      ctx.strokeStyle='#05091b';
      ctx.stroke();
    }
    ctx.lineWidth=manual?2.5:prism?2.2:1.8;
    ctx.shadowBlur=10+pulse*5+(prism?5:0);
    ctx.strokeStyle=color;
    ctx.shadowColor=color;
    ctx.stroke();
    if(prism)ctx.beginPath();
  }
  ctx.shadowBlur=0;
  ctx.globalAlpha=.95;
  for(let i=0;i<4;i++){
    if(manual){
      ctx.rotate(Math.PI/2);
      ctx.beginPath();
      ctx.moveTo(radius-5,0);
      ctx.lineTo(radius+3,-4);
      ctx.lineTo(radius+3,4);
      ctx.closePath();
      ctx.lineWidth=2;
      ctx.strokeStyle='#05091b';
      ctx.stroke();
      ctx.fillStyle='#ffffff';
      ctx.fill();
    }else{
      const a=i*Math.PI/2+Math.PI/4+now*.00012,x=Math.cos(a),y=Math.sin(a);
      ctx.strokeStyle=prism?rainbowCoreColor(i*90+45+now*.04):'#ffffff';
      ctx.lineWidth=prism?2:1.2;
      ctx.beginPath();
      ctx.moveTo(x*(radius+2),y*(radius+2));
      ctx.lineTo(x*(radius+(prism?7:6)),y*(radius+(prism?7:6)));
      ctx.stroke();
    }
  }
  ctx.fillStyle=prism?rainbowCoreColor(180+now*.04):accent;
  ctx.beginPath();
  ctx.arc(0,0,prism?2.2:1.8,0,Math.PI*2);
  ctx.fill();
  if(core?.id==='corvus'){
    // The next swing is readable even when movement carries the target
    // across the edge between attacks. All three pips mark the stronger third hit.
    const next=player.swingCount%3+1;
    const edge=dist(player,target)>=scytheEdge();
    for(let i=0;i<3;i++){
      const x=(i-1)*9,y=Math.round(radius)+(i===1?9:7);
      ctx.beginPath();
      ctx.moveTo(x,y-4);ctx.lineTo(x+3.5,y);ctx.lineTo(x,y+4);ctx.lineTo(x-3.5,y);
      ctx.closePath();
      ctx.lineWidth=3;ctx.strokeStyle='#0d071b';ctx.stroke();
      ctx.fillStyle=i>=next?'#634277':edge?'#f2e5ff':accent;
      ctx.fill();
    }
  }
  ctx.restore();
}

function droneHull(type){
  return (type==='support'?42:34)+(player.natureSeedling?6:0);
}

function blackSunActive(){
  return core?.id==='nova'&&skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0);
}


// All area hits use the normal damage pipeline and a distinct tag. Only
// primary attacks can feed their own reactions, never the splash they cause.
function liveTargets(center,radius,visit){
  const inside=t=>t&&t.hp>0&&!t.inactive&&!(t.delusion>0)&&dist(t,center)<=radius+(t.r||0);
  for(const t of enemies)if(inside(t))visit(t);
  if(inside(blackHole))visit(blackHole);
}

function field(type,origin,life,radius,extra={}){
  const fx={type,ascended:type!=='natureVine'&&type!=='lightLance',x:origin.x,y:origin.y,max:life,life,radius,color:core.color,tick:0,...extra};
  skillFx.push(fx);
  return fx;
}

function areaStrike(center,radius,power,tag,color=core.color,splash=power){
  liveTargets(center,radius,t=>applyDamage(t,player.damage*(t===center?power:splash),color,false,tag));
  field('ascensionWave',center,.3,radius,{color});
  burst(center.x,center.y,color,5);
}

function ignite(t,dps=8){
  t.burn=Math.max(2.4,t.burn||0);
  t.burnDps=Math.max(t.burnDps||0,dps*(player.burnMult||1));
}

function heatHit(t,heat,detonate=false,cast=false){
  if(!(player.ascension>=5||cast)||t.inactive)return;
  const total=(t.heat||0)+heat;
  if(total<5&&!detonate){t.heat=total;return;}
  t.heat=0;
  const power=.92+(detonate?total*.22:0)+(player.voidWeaponPassive==='cinder-oath'?.3:0);
  // Keep the full primary hit while limiting chain damage in a tight pack.
  areaStrike(t,72,power,'ERUPTION','#ff9845',power*.4);
  if(player.path==='Supernova'){
    if(t.hp>0)applyDamage(t,player.damage*1.2,'#ffe299',false,'SUPERNOVA');
    if(player.ascension>=15&&!(t.reignite>0))t.reignite=1;
  }else if(player.path==='Wildfire'&&player.ascension>=15){
    const patches=skillFx.filter(f=>f.type==='emberGround'&&f.life>0);
    const near=patches.find(f=>dist(t,f)<42);
    if(near)near.life=3;
    else{
      if(patches.length>=8)patches[0].life=0;
      field('emberGround',t,3,65);
    }
  }
}

function fractureHit(t,amount,force=false,cast=false){
  if(!(player.ascension>=5||cast))return;
  const execution=player.path==='Executioner';
  const stacks=(t.fracture||0)+amount;
  if(!force&&stacks<(execution&&player.ascension>=15?3:5)){t.fracture=stacks;return;}
  t.fracture=0;
  if(t.hp>0)applyDamage(t,player.damage*(.45+.16*stacks)*(execution?2:1),'#baf6ff',false,'FRACTURE');
  field('ascensionWave',t,.3,64);
  if(player.path==='Blizzard')liveTargets(t,120,e=>{
    if(e===t)return;
    e.slow=Math.max(2,e.slow||0);
    applyDamage(e,player.damage*.85,'#baf6ff',false,'FRACTURE SPLASH');
    if(player.ascension>=15){
      e.frostStacks=(e.frostStacks||0)+2;
      if(e.frostStacks>=5){e.frostStacks=0;e.frozen=Math.max(e.frozen||0,1.5);}
    }
  });
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.atan2(t.y-player.y,t.x-player.x);
    bullets.push({type:'ice',x:t.x,y:t.y,damage:player.damage*.42,color:'#baf6ff',r:3,life:.5,
      vx:Math.cos(a)*410,vy:Math.sin(a)*410,rangeLeft:195,pierce:2,hitEnemies:[t],iceShard:true});
  }
  if(player.voidWeaponPassive==='stillpoint'){
    const aim=getPriorityTarget(t,340,[t])||(t.hp>0?t:null);
    if(aim)field('iceSpear',t,.65,12,{y:t.y-32,target:aim});
  }
}

const reactionPairs=[
  ['FIRE','FROST','THERMAL SHOCK','#ff976b'],
  ['FROST','LIGHTNING','SUPERCONDUCT','#8cdcff'],
  ['FIRE','NATURE','WILDFIRE','#ff843a'],
  ['LIGHTNING','NATURE','OVERGROWTH','#92ff9a']
];
function prismReaction(t,element,cast=false){
  if(t.hp<=0)return;
  const marks=t.elementalEffects;
  if(player.voidWeaponPassive==='prism-paradox'&&!(player.paradoxTimer>0)){
    const missing=ELEMENTAL_CORE_ELEMENTS.find(s=>!(marks[s.name]>0));
    if(missing){
      addElementalEffect(t,missing.name);
      player.paradoxTimer=weaponInterval(3);
      burst(t.x,t.y,missing.color,5);
    }
  }
  if(!(player.ascension>=5||cast))return;
  const cooldown=player.path==='Harmony'?.5:1;
  if(!(t.cataclysmCd>0)&&ELEMENTAL_CORE_ELEMENTS.every(s=>marks[s.name]>0)){
    t.cataclysmCd=4*cooldown;
    areaStrike(t,112,2.4,'CATACLYSM','#ff98fa',2.85);
    return;
  }
  if(t.reactionCd>0)return;
  const pair=reactionPairs.find(([a,b])=>(element===a||element===b)&&marks[a]>0&&marks[b]>0);
  if(!pair)return;
  t.reactionCd=1.2*cooldown;
  const [,,tag,color]=pair;
  if(tag==='THERMAL SHOCK')areaStrike(t,80,1.1,tag,color);
  if(tag==='SUPERCONDUCT'){
    t.exposed=3;
    applyDamage(t,player.damage*.6,color,false,tag);
  }
  if(tag==='WILDFIRE'){
    liveTargets(t,115,ignite);
    areaStrike(t,115,.55,tag,color);
  }
  if(tag==='OVERGROWTH'){
    liveTargets(t,90,e=>{if(e!==blackHole&&!e.isMiniBoss)e.rooted=Math.max(1.5,e.rooted||0);});
    areaStrike(t,90,.85,tag,color);
  }
  if(player.ascension<15)return;
  const harmony=player.path==='Harmony',hit=[t];
  if(!harmony&&t.hp>0)applyDamage(t,player.damage*.65,color,false,'REACTION ECHO');
  for(let i=0;i<(harmony?2:1);i++){
    const other=getPriorityTarget(t,165,hit);
    if(!other)break;
    hit.push(other);
    addLightningArc(t,other,'chain');
    addElementalEffect(other,element);
    applyDamage(other,player.damage*.65,color,false,'REACTION ECHO');
  }
}

function addDebt(amount){
  if(player.ascension>=5)player.debt=Math.min(100,(player.debt||0)+amount);
}

function gainMass(count=1){
  player.mass=Math.min(6,(player.mass||0)+count);
}

function ascendedHit(t,tag,shot){
  if(!(player.ascension>=5))return;
  switch(core.id){
    case 'ember':
      if(tag==='FIRE RING'||tag==='INFERNAL BARRAGE')heatHit(t,2);
      else if(tag==='SOLAR'||tag==='FLARE')heatHit(t,1,true);
      else if(shot&&!tag)heatHit(t,1);
      break;
    case 'frost':
      if(shot&&!shot.iceShard&&!tag&&(t.frozen>0||t.slow>0||t===blackHole||t.isBoss||t.isMiniBoss||t.isFinalBoss))
        fractureHit(t,shot.frostEmpowered?2:1);
      break;
    case 'vengeance':
      if(tag==='BLEED'){
        addDebt(player.path==='Bloodlust'&&player.hp<player.maxHp*.5?4:2);
        if(player.path==='Bloodguard'&&player.ascension>=15)grantVengeanceShield(player.maxHp*.008);
      }
      break;
    case 'nova':
      if(t.aetherRendStacks===10&&!(t.ruptureCd>0)&&/BEAM|GRAVITY|STASIS/.test(tag)){
        t.ruptureCd=2;
        if(player.path==='Devourer')gainMass();
        // The rupture is strongest on its owner. Overlapping wells must
        // not multiply full-strength ruptures by the size of the crowd.
        const power=t===blackHole||t.isBoss||t.isMiniBoss?1.68:.84;
        areaStrike(t,60,power,'INSTABILITY','#fff3ab',.12);
      }
      break;
    case 'flash':
      if(tag==='LIGHTNING')spendFlashCharge();
      break;
  }
}


// Resolve once per paid cast. Recasts only advance an existing field.
// Count the current build here so an exchange or restored run takes effect
// without keeping a second set of permanent unlock flags.
function castExclusive(key){
  if(drill)return;
  const form=dashForms[core.id];
  const tier=form.tiers.find(t=>t.key===key);
  const count=equippedExclusives().size;
  if(count<tier.at)return;
  const enhanced=count>=tier.enhance;
  if(core.id==='corvus'){dashEffect(core.id,player,enhanced?70:48,enhanced);return;}
  const targets=[];
  liveTargets(player,CORE_TARGET_RANGE,t=>targets.push(t));
  targets.sort((a,b)=>dist(a,player)-dist(b,player));
  const nearest=targets[0];
  const hit=(t,power)=>applyDamage(t,player.damage*power,form.color,false,tier.name.toUpperCase());
  const link=t=>dashEffect(core.id,t,24,enhanced,player);
  dashEffect(core.id,player,enhanced?70:48,enhanced);
  if(key==='E'){
    switch(core.id){
      case 'ember':
        for(const t of targets.slice(0,3)){
          link(t);ignite(t);heatHit(t,3,enhanced,true);
        }
        break;
      case 'frost':
        for(const t of targets.slice(0,3)){
          link(t);
          t.frozen=Math.max(t.frozen||0,2);
          if(enhanced)fractureHit(t,3,true,true);
        }
        break;
      case 'flash':
        player.charge=100;
        if(enhanced){
          const node=field('conductor',player,4,20);
          if(nearest){
            // Live Current keeps its immediate hit and primes the next basic.
            spendFlashCharge();
            areaStrike(nearest,82,.95,'DISCHARGE');
            relayBolt(nearest,{nodes:[node]});
          }
          player.charge=100;
        }
        break;
      case 'nature':
        liveTargets(player,185,t=>{t.vineBound=Math.max(t.vineBound||0,2);});
        if(enhanced)for(const d of natureDrones){
          d.attackTimer=0;d.healTimer=0;
        }
        break;
      case 'elemental':
        if(nearest){
          link(nearest);
          const time=e=>nearest.elementalEffects?.[e.name]||0;
          const order=[...ELEMENTAL_CORE_ELEMENTS].sort((a,b)=>time(a)-time(b));
          for(const e of order.slice(0,enhanced?4:2))addElementalEffect(nearest,e.name);
          if(enhanced)prismReaction(nearest,order.at(-1).name,true);
        }
        break;
      case 'vengeance':
        if(enhanced)addDebt(15);
        for(const t of targets.slice(0,4)){
          link(t);applyBladeBleed(t,2);hit(t,1.5);
          if(enhanced&&t.hp>0)hit(t,1.5);
        }
        break;
      case 'remielle':
        for(const t of targets.slice(0,3)){
          link(t);applyLumineBuildup(t,2);
          if(enhanced)castFeathers([t],2);
        }
        break;
      case 'nova':
        for(const t of targets.slice(0,4)){link(t);applyRend(t,4);}
        if(enhanced&&nearest)areaStrike(nearest,55,2.5,'TIDAL SURGE');
        break;
    }
    return;
  }

  switch(core.id){
    case 'ember':
      field('afterburn',player,1,340,{enhanced});
      break;
    case 'frost':
      for(const t of targets.slice(0,6)){
        if(t.hp<=0)continue;
        t.slow=Math.max(t.slow||0,3);
        if(enhanced)t.frozen=Math.max(t.frozen||0,2);
        fractureHit(t,2,enhanced,true);
      }
      break;
    case 'flash':
      field('thunderhead',player,3.2,CORE_TARGET_RANGE,{enhanced,left:enhanced?6:3,tick:.35});
      break;
    case 'nature':
      if(enhanced)for(const d of natureDrones)if(d.hp>0)d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.3);
      for(const side of enhanced?[-1,1]:[1]){
        field('thornTurret',{x:player.x+side*54,y:player.y},6,12,{garden:true});
      }
      break;
    case 'elemental':
      for(const t of targets.slice(0,5)){
        if(t.hp<=0)continue;
        link(t);
        for(const e of ELEMENTAL_CORE_ELEMENTS.slice(0,enhanced?4:2))addElementalEffect(t,e.name);
        // The cast gets one guaranteed reaction even immediately after E.
        if(enhanced)t.cataclysmCd=0;
        else t.reactionCd=0;
        prismReaction(t,'FIRE',true);
      }
      break;
    case 'vengeance':
      field('bloodHost',player,6,64,{count:enhanced?4:2,moon:true});
      if(enhanced)for(const t of targets){
        applyBladeBleed(t,2);
        field('bladeSlash',player,.22,10,{tx:t.x,ty:t.y});
        hit(t,1.6);
      }
      break;
    case 'remielle':
      castFeathers(targets,enhanced?10:5);
      if(enhanced)for(const t of targets.slice(0,5))applyLumineBuildup(t,1);
      break;
    case 'nova':
      for(const t of targets.slice(0,6)){
        applyRend(t,enhanced?10:5);
        if(enhanced)field('eclipse',t,2,24,{target:t});
      }
      break;
  }
}

function castFeathers(targets,count){
  if(!targets.length)return;
  for(let i=0;i<count;i++){
    const t=targets[i%targets.length],a=2*Math.PI*i/count;
    skillMissiles.push({x:player.x,y:player.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,
      speed:450,damage:player.damage*.8,life:2.5,targetId:t.id??null,
      targetRef:t===blackHole?null:t,targetCore:t===blackHole,
      color:'#fff3dd',r:4,lightFeather:true,starfall:true,hitTargets:[]});
  }
}

function stepCastField(f,dt,ends){
  if(f.type==='afterburn'&&ends){
    areaStrike(f,f.radius,1.1,'AFTERBURN');
    let remaining=5;
    if(f.enhanced)liveTargets(f,f.radius,t=>{
      if(remaining>0){remaining--;ignite(t);heatHit(t,2,true,true);}
    });
  }else if(f.type==='eclipse'){
    const t=f.target;
    if(!(t?.hp>0)||t.inactive){f.life=0;return;}
    f.x=t.x;f.y=t.y;
    if(ends)applyDamage(t,player.damage*2.2,core.color,false,'ECLIPSE');
  }else if(f.type==='thunderhead'&&f.left>0&&(f.tick-=dt)<=0){
    f.tick+=.46;
    f.left--;
    const target=getPriorityTarget(player,f.radius);
    if(target){
      addLightningArc({x:target.x,y:target.y-180},target,'thunder');
      areaStrike(target,92,1.65,'THUNDERHEAD',FLASH_BLUE);
      if(f.enhanced&&target!==blackHole)target.stunned=Math.max(target.stunned||0,.6);
    }
  }
}


function flashDash(x,y){
  const conductors=skillFx.filter(f=>f.type==='conductor'&&f.life>0);
  const previous=conductors.at(-1),limit=player.path==='Thunderlord'&&player.ascension>=15?3:1;
  if(previous&&player.path==='Stormrunner'&&player.ascension>=15){
    addLightningArc(previous,player);
    areaStrike(previous,105,1.4,'REDIRECT');
  }
  while(conductors.length>=limit)conductors.shift().life=0;
  field('conductor',{x,y},6,20,{charges:2});
  if(player.ascension>=20&&player.flashFieldTimer>0){
    addLightningArc({x:player.x,y:player.y-185},player,'thunder');
    areaStrike(player,145,3.2,'THUNDERFIELD DASH',FLASH_BLUE);
  }
}

function spendFlashCharge(){
  if(player.charge>=100){
    player.charge=0;
    if(player.path==='Stormrunner')dashCooldown=Math.max(0,dashCooldown-1);
  }
}

// Visit each live node once per bolt, even when Thunderlord hits two enemies.
function relayBolt(target,{from=target,hit=new Set([target]),onJump=to=>hit.add(to),nodes=skillFx}={}){
  for(const fx of nodes){
    if(fx.type!=='conductor'||fx.life<=0||fx.used||fx.charges===0)continue;
    for(let i=0;i<(player.path==='Thunderlord'?2:1);i++){
      const origin=i===0?fx:from;
      const to=getPriorityTarget(origin,290,[...hit])||(i===0&&target.hp>0?target:null);
      if(!to)break;
      if(i===0){
        addLightningArc(from,fx);
        // Live Current and conductors in older checkpoints have one use.
        if(fx.charges!=null)fx.charges--;
        fx.used=!fx.charges;
      }
      addLightningArc(origin,to);
      applyDamage(to,player.damage*(player.path==='Thunderlord'?1.45:.95),core.color,false,'RELAY');
      onJump(to);
      from=to;
    }
    if(player.voidWeaponPassive==='thunderclap-protocol'&&target.hp>0){
      addLightningArc(fx,target);
      applyDamage(target,player.damage*weaponPower(),core.color,false,'RETURN BOLT');
    }
  }
  return from;
}

function ascendedUltimate(){
  if(player.voidWeaponPassive==='general-paradox-battery')energy=Math.min(100,energy+12);
  if(player.voidWeaponPassive==='last-light-first-dawn')player.refundHits=4;
  if(!(player.ascension>=5))return;
  const final=player.ascension>=20;
  if(core.id==='vengeance'){
    const debt=player.debt||0;
    player.debt=0;
    if(debt)areaStrike(player,300,debt*.035,'BLOOD DEBT');
    if(final)field('bloodHost',player,8,64,{count:1+Math.floor(debt/20)});
  }
  if(!final)return;
  if(core.id==='ember')field('movingSun',player,6,155);
  if(core.id==='elemental')field('prismChorus',player,3,125);
  if(core.id==='remielle'&&player.voidflares>=4){
    player.finaleSet=(player.finaleSet||0)+1;
    field('dawnFinale',player,3.28,155,{setId:player.finaleSet});
  }
}

function recastField(ultimate){
  if(ultimate&&core.id==='frost'&&player.ascension>=5&&player.frostStormTimer>0)return 'SHATTER';
  if(core.id!=='nova')return '';
  const type=ultimate?'aetherBlackSun':'aetherStasis';
  return skillFx.some(f=>f.type===type&&f.life>0&&(ultimate||f.phase==='stasis'))?
    (ultimate?'COLLAPSE':'LAUNCH'):'';
}

function recastAbility(ultimate){
  if(!recastField(ultimate))return false;
  // Cross the normal expiry boundary on the next simulation step. All damage,
  // cleanup, sound and end-of-cast hooks then run exactly once.
  if(core.id==='frost')player.frostStormTimer=.00001;
  else if(ultimate)skillFx.find(f=>f.type==='aetherBlackSun'&&f.life>0).life=.00001;
  else{
    const f=skillFx.find(f=>f.type==='aetherStasis'&&f.phase==='stasis'&&f.life>0);
    f.life=f.max-5-f.stasisBonus;
    player.skillActive=Math.min(player.skillActive,f.life);
  }
  return true;
}

function consumeWells(fx){
  for(const well of skillFx){
    if(well.type!=='aetherWell'||well.life<=0||dist(fx,well)>fx.radius)continue;
    well.life=0;
    gainMass();
    fx.collapseDamage=Math.min(player.damage*7,fx.collapseDamage+.65*well.collapseDamage);
    burst(well.x,well.y,'#fff1a0',5);
  }
}

function collapseWake(fx){
  if(player.path==='Oblivion'&&player.ascension>=15)
    field('implosion',fx,.38,Math.min(220,fx.radius),{color:'#fff3ae'});
  if(fx.type==='aetherBlackSun'&&player.ascension>=20)field('horizon',fx,4,190,{color:'#fff1a1'});
}

function tickAscendedFields(dt){
  for(const key of ['paradoxTimer','reprisalTime','axiomTime','spindleTime','crystalSync']){
    if(player[key]>0)player[key]=Math.max(0,player[key]-dt);
  }
  if(core.id==='elemental'||core.id==='nova'||player.path==='Supernova'){
    for(const t of enemies)tickReaction(t,dt);
    if(blackHole&&!blackHole.inactive)tickReaction(blackHole,dt);
  }
  if(core.id==='nature'&&player.ascension>=20&&player.natureUltBuffTimer>0){
    player.vineTick=(player.vineTick||0)-dt;
    if(player.vineTick<=0){
      player.vineTick=.45;
      liveTargets(player,125,t=>{
        if(natureDrones.some(d=>pointSegmentDistance(t.x,t.y,d.x,d.y,player.x,player.y)<(t.r||8)+15))
          applyDamage(t,player.damage*.65,'#96ffb1',false,'WORLDTREE');
      });
    }
  }
}

function tickReaction(t,dt){
  if(t.reignite>0){
    const before=t.reignite;
    t.reignite-=dt;
    if(t.hp>0&&((before>.5&&t.reignite<=.5)||t.reignite<=0))areaStrike(t,46,.72,'SUPERNOVA');
  }
  if(t.ruptureCd>0)t.ruptureCd-=dt;
  if(t.detonationCd>0)t.detonationCd-=dt;
  if(t.reactionCd>0)t.reactionCd-=dt;
  if(t.cataclysmCd>0)t.cataclysmCd-=dt;
  if(t.exposed>0)t.exposed-=dt;
}

// Uses the shared room-local effect list so fields follow camera shifts,
// freeze in menus and expire on room changes.
function advanceField(f,dt,previousLife){
  if(f.corvus)return stepCorvusField(f,dt,previousLife);
  const ends=previousLife>0&&f.life<=0;
  switch(f.type){
    case 'afterburn':
    case 'eclipse':
    case 'thunderhead':
      stepCastField(f,dt,ends);
      break;
    case 'movingSun':
    case 'emberGround': {
      const sun=f.type==='movingSun';
      if(sun){f.x=player.x;f.y=player.y;}
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=.5;
      liveTargets(f,f.radius,t=>{
        ignite(t);
        if(sun)heatHit(t,2);
        if(t.hp>0)applyDamage(t,player.damage*(sun?.58:.25),'#ff9c65',false,sun?'SOLAR AURA':'SCORCHED GROUND');
      });
      break;
    }
    case 'iceSpear':{
      if(f.life>.43)break;
      const t=f.target?.hp>0?f.target:getPriorityTarget(f,310);
      if(!t){f.life=0;break;}
      const d=dist(t,f)||1,step=Math.min(1,dt*850/d);
      f.x+=(t.x-f.x)*step;f.y+=(t.y-f.y)*step;
      if(step===1||d<=t.r+5){
        f.life=0;
        applyDamage(t,player.damage*weaponPower(),'#dbfaff',false,'STILLPOINT SPEAR');
      }
      break;
    }
    case 'bloodHost':{
      f.x=player.x;f.y=player.y;
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=1;
      const targets=[];
      for(let i=0;i<f.count;i++){
        const t=getPriorityTarget(player,440,targets)||targets.find(e=>e.hp>0);
        if(!t)break;
        targets.push(t);
        const a=f.life*2+i*2*Math.PI/f.count;
        field('bladeSlash',{x:f.x+64*Math.cos(a),y:f.y+64*Math.sin(a)},.22,10,{tx:t.x,ty:t.y});
        applyDamage(t,player.damage*(f.moon?.85:.62),'#ff526e',false,'SPECTRAL BLADE');
      }
      break;
    }
    case 'thornTurret':{
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=f.garden?.85:weaponInterval(.9);
      const t=getPriorityTarget(f,290);
      if(t){
        field('natureVine',f,.2,9,{tx:t.x,ty:t.y});
        applyDamage(t,player.damage*(f.garden?.5:.26*weaponPower())*(1+.16*(player.natureDpsDamageUpgrade||0)),'#98ff8c',false,f.garden?'WILD GARDEN':'SEED TURRET');
      }
      break;
    }
    case 'prismChorus':
    case 'dawnFinale':{
      if(!ends)break;
      const prism=f.type==='prismChorus',t=getPriorityTarget(player,600);
      const sources=prism?elementalSummons.filter(s=>s.lifeTimer>0):featherTraps.filter(s=>s.finaleSet===f.setId&&s.life>0);
      if(!t||!sources.length)break;
      for(const s of sources){
        field('lightLance',s,.38,12,{tx:t.x,ty:t.y,color:core.color});
        if(!prism){s.life=0;s.hit=true;}
      }
      areaStrike(t,f.radius,prism?2+1.3*sources.length:6.5,prism?'FOURFOLD FINALE':'DAWN FINALE');
      break;
    }
    case 'forgeCharge':
      if(f.target?.hp>0){f.x=f.target.x;f.y=f.target.y;}
      if(ends)areaStrike(f,89,1.8*weaponPower(),'FORGE BLAST','#ffd795');
      break;
    case 'implosion':
      if(ends)areaStrike(f,f.radius,1.25,'IMPLOSION','#fff3ae');
      break;
  }
}


function weaponInterval(seconds){
  const r=player.voidWeaponRefinementLevel||0;
  return seconds*(r>=4?.8:r>=2?.9:1);
}
function weaponPower(){
  const r=player.voidWeaponRefinementLevel||0;
  return r===5?1.25:r>=3?1.12:1;
}

function generalHitBonus(t,crit){
  switch(player.voidWeaponPassive){
    case 'general-parallax-crown':return crit&&t.hp>t.maxHp*.75?1.18:1;
    case 'general-fractured-crown':return crit&&t.hp<t.maxHp*.40?1.25:1;
    case 'general-eclipse-regulator':return energy>=100?1.15:1;
    case 'general-singularity-compass':return t===blackHole||t.isBoss||t.isMiniBoss||t.isFinalBoss?1.12:1;
    case 'general-starfall-mandrel':return dist(player,t)>260?1.16:1;
    case 'general-axiom-engine':return player.axiomTime>0?1.18:1;
    default:return 1;
  }
}

function stackForge(t,tag,shot){
  if(!((shot&&!shot.iceShard&&!shot.natureDroneShot&&!shot.elementalSummon&&(!tag||tag.startsWith('ELEMENTAL AUTO')))||
    tag==='LIGHTNING'||tag==='VINE STRIKE'||tag==='REAPING CRESCENT'||tag==='CRIMSON REAVER'||tag==='AETHER TWIN BEAM'))return;
  t.forgeHits=(t.forgeHits||0)+1;
  if(t.forgeHits>=4){
    t.forgeHits=0;
    field('forgeCharge',t,weaponInterval(.6),25,{target:t,color:'#ffdb89'});
  }
}

function excessHealing(amount){
  if(player.voidWeaponPassive==='general-eternal-keystone'&&amount>0){
    player.keystone=Math.min(player.maxHp*.2,(player.keystone||0)+amount*weaponPower());
  }
}

function heatPriority(target){
  let hottest=target;
  liveTargets(player,CORE_TARGET_RANGE,t=>{
    if(dist(t,player)<=CORE_TARGET_RANGE&&(t.heat||0)>(hottest.heat||0))hottest=t;
  });
  return hottest;
}

function weaponMissileHit(m,target){
  if(m.lightFeather&&player.refundHits>0&&player.voidWeaponPassive==='last-light-first-dawn'){
    if(--player.refundHits===0){
      player.voidflares=Math.min(player.maxVoidflares||3,(player.voidflares||0)+1);
      burst(player.x,player.y,'#fff4c9',8);
    }
  }
  if(m.voidWeaponSeed&&m.voidWeaponSeedSplash){
    const existing=skillFx.filter(f=>f.type==='thornTurret'&&!f.garden&&f.life>0);
    if(existing.length>=2)existing[0].life=0;
    field('thornTurret',target,4,12);
  }
}

// Exclusive source buckets. Record actual HP and shield loss only, including
// damage that bypasses the ordinary hit path (Burn and Flash links).
function trackDamage(value,tag,shot){
  if(!(value>0)||!Number.isFinite(value))return;
  const totals=player.runDamage??={};
  let key='Basic';
  if(tag.startsWith('COMPANION '))key='Companion';
  else if(shot?.natureDroneShot||shot?.elementalSummon||/MINI-CORE|WILD GARDEN|WORLDTREE|SPECTRAL BLADE/.test(tag))key='Summons';
  else if(shot?.omega||shot?.fromVoidWeapon||/EXECUTION SCYTHE|SHADOW CRESCENT|BARRAGE|EVENTIDE ARRAY|PREDATORY BLOOM|DAWN FEATHER|PRISMATIC DETONATION|GLACIAL SHATTER|RETURN BOLT|STILLPOINT SPEAR|SEED TURRET|OVERLOAD CIRCUIT|FORGE BLAST|KEYSTONE|OMEGA ECHO/.test(tag))key='Weapon';
  else if(/BURN|BLEED|ERUPTION|FRACTURE|REACTION|SUPERCONDUCT|THERMAL SHOCK|WILDFIRE|OVERGROWTH|^CATACLYSM|INSTABILITY|LUMOX|SUPERNOVA|SCORCHED GROUND/.test(tag)||shot?.iceShard)key='Reactions';
  else if(tag&&!/^(REAPING CRESCENT|PHANTOM SCYTHE|LIGHTNING|CHAIN LIGHTNING|SIDE ARC|VINE STRIKE|TWIN VINE|CRIMSON REAVER|AETHER TWIN BEAM|ELEMENTAL AUTO ATTACK|ELEMENTAL SPLASH)/.test(tag))key='Abilities';
  totals[key]=(totals[key]||0)+value;
}


function applyLumineBuildup(target,amount=1){
  if(core?.id!=='remielle'||!target||target.hp<=0)return;
  if(player.auralisFirstLight&&!target.lumineStacks){
    amount++;
    // Seed directly so First Light can't bounce back onto the original target.
    const other=nearestRelicTarget(target,145);
    if(other&&!other.lumineStacks){
      other.lumineStacks=1;
      other.lumineTimer=5;
      dashEffect('remielle',other,23,false,target);
    }
  }
  target.lumineStacks=(target.lumineStacks||0)+amount;
  target.lumineTimer=5;
  if(target.lumineStacks>=4){
    const stored=player.voidflares||0;
    const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
    const dmg=player.damage*(1.55*(player.luminizeMult||1)+stored*.12)*(target.voidflareDotTimer>0?1.5:1);
    applyDamage(target,dmg,'#ffb5e2',true,'LUMOX');
    if(player.coreResonance)echoLumox(target);
    if(player.haloMend&&player.skillShield>0&&player.skillShieldHp<player.skillShieldMax&&!(relicState().haloCd>0)){
      relicState().haloCd=2;
      player.skillShieldHp=Math.min(player.skillShieldMax,player.skillShieldHp+Math.ceil(player.maxHp*.03));
    }
    if(player.morningStar&&!(relicState().morningCd>0)){
      relicState().morningCd=1;
      addEnergy(3);
    }
    target.lumineStacks=0;
    target.lumineTimer=0;
    player.voidflares=Math.min(player.maxVoidflares||3,stored+1);
    if(player.ascension>=5){
      const aim=getPriorityTarget(target,320,[target])||(target.hp>0?target:null);
      if(aim)for(let i=0;i<(player.path==='Seraph'?2:1);i++){
        skillMissiles.push({x:target.x,y:target.y,vx:i?120:-120,vy:-155,speed:410,damage:player.damage*.55,
          life:2,targetId:aim.id??null,targetRef:aim===blackHole?null:aim,targetCore:aim===blackHole,
          color:'#fff3dd',r:4,lightFeather:true,lumoxFeather:true,hitTargets:[]});
      }
    }
    if(player.voidWeaponPassive==='last-light-first-dawn'&&!(relicState().featherCd>0)){
      relicState().featherCd=1.25;
      sfx('dawn_feathers',(target.x-player.x)/CORE_TARGET_RANGE);
      const count=[2,3,4,5,6][rank-1];
      const featherDamage=player.damage*([.75,.90,1.05,1.20,1.35][rank-1]);
      const featherTargets=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)&&e!==target&&dist(e,target)<300).sort((a,b)=>dist(a,target)-dist(b,target));
      for(let n=0;n<count;n++){
        const featherTarget=featherTargets[n%Math.max(1,featherTargets.length)]||target;
        const angle=Math.atan2(featherTarget.y-target.y,featherTarget.x-target.x)+(n-count/2)*.20;
        skillMissiles.push({
          x:target.x,
          y:target.y,
          vx:Math.cos(angle)*90,
          vy:Math.sin(angle)*90,
          speed:390,
          damage:featherDamage,
          life:4,
          targetId:featherTarget.id??null,
          targetRef:featherTarget===blackHole?null:featherTarget,
          targetCore:featherTarget===blackHole,
          color:'#ffb5e2',
          r:4,
          lightFeather:true,
          extraPierce:rank,
          hitTargets:[]
        });
      }
      if(Math.random()<[.25,.30,.35,.40,.45][rank-1]&&featherTraps.filter(f=>!f.hit&&f.life>0).length<8){
        featherTraps.push({x:target.x+rand(-8,8),y:target.y+rand(-8,8),age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true,fromWeaponCrystal:true});
        sfx('crystal_spawn');
      }
    }
    burst(target.x,target.y,'#ffd8f0',11);
    notify(`AURALIS · LUMOX · VOID BURST ${player.voidflares}/${player.maxVoidflares||3}`);
    updateUI();
  }
}

function tickVoidBurst(target,dt){
  if(!(target.voidflareDotTimer>0)||target.hp<=0||target.inactive)return;
  const elapsed=Math.min(target.voidflareDotTimer,dt);
  target.voidflareDotTimer-=elapsed;
  const time=(target.voidflareDotTick||0)+elapsed;
  const ticks=Math.floor((time+1e-8)/.5);
  target.voidflareDotTick=Math.max(0,time-ticks*.5);
  if(!ticks||!(target.voidflareDotDps>0))return;
  applyDamage(target,target.voidflareDotDps*.5*ticks,'#fff1f7',false,'VOID BURST');
  burst(target.x+rand(-target.r,target.r),target.y+rand(-target.r,target.r),'#ffd8f0',1);
}

function firePhaseFlowAttack(tag='PRISM FLIGHT',origin=null,excludedTargetId=null){
  if(!player||core?.id!=='remielle')return false;
  const source=origin||player;
  const enemyTarget=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&e.id!==excludedTargetId&&withinCoreRange(source,e)).sort((a,b)=>dist(source,a)-dist(source,b))[0]||null;
  const coreTarget=(blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(source,blackHole))?blackHole:null;
  const target=enemyTarget||coreTarget;
  if(!target)return false;// Prism Flight is a rapid passive-stack applicator; keep its original cadence but sharply reduce per-strike damage.
  const rank=player.skillLevel||0,power=player.phaseFlowPower||0,dmg=player.damage*(.20+rank*.025)*(1+power*.18)*(1+(player.remielleSkillRelic||0)*.22);
  const hit=(victim,suffix='')=>{
    applyDamage(victim,dmg,core.color,true,tag+suffix);
    if(enemies.includes(victim))applyLumineBuildup(victim);
    burst(victim.x,victim.y,'#fff0fa',7);
    skillFx.push({type:'lightLance',x:source.x,y:source.y,tx:victim.x,ty:victim.y,life:.20,max:.20,radius:(victim.r||10)+8,color:'#ffd8f0'});
  };
  hit(target);
  if(player.path==='Seraph'&&player.ascension>=15&&player.skillActive>0&&!(player.crystalSync>0)){
    player.crystalSync=.65;
    for(const f of featherTraps){
      if(f.hit||f.life<=0||target.hp<=0)continue;
      field('lightLance',f,.18,9,{tx:target.x,ty:target.y,color:'#fff1c8'});
      applyDamage(target,player.damage*.24,'#ffd7ec',false,'CRYSTAL SYNC');
    }
  }
  if(enemyTarget&&coreTarget&&target!==coreTarget&&withinCoreRange(source,coreTarget)){hit(coreTarget,' · SINGULAR CORE');}
  return target
}


const triggerRicochetChain=createRicochetSystem({getPlayer:()=>player,getCore:()=>core,getEnemies:()=>enemies,getSkillFx:()=>skillFx,dist,applyDamage,addLightningArc,burst});

function launchElementalVerdantSalvo(target,damage){
  const missileCount=3+Math.min(2,player?.elementalMissileBonus||0);
  for(let i=0;i<missileCount;i++){
    skillMissiles.push({
      x:player.x+rand(-7,7),
      y:player.y+rand(-7,7),
      vx:target?rand(-45,45):0,
      vy:target?rand(-45,45):0,
      speed:360+(player.skillLevel||0)*16,
      damage:damage*.52*(player?.elementalMissilePower||1)*(player?.elementalDamageMult||1)*1.12,
      critChance:.40,
      life:4.5,
      targetId:target&&target!==blackHole?(target.id??null):null,
      targetRef:target&&target!==blackHole?target:null,
      targetCore:target===blackHole,
      color:'#70e58a',
      r:5,
      elementalMissile:true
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
  target.elementalEffects[elementName]=ELEMENTAL_EFFECT_DURATION+.8*(player.spectralFocus||0);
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
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 11px monospace';
  effects.forEach((name,i)=>{
    const mark=ELEMENTAL_EFFECT_MARKS[name],x=x0+i*gap;
    ctx.fillStyle='rgba(8,12,25,.88)';
    ctx.fillRect(x-6,y-7,12,13);
    ctx.strokeStyle=mark.color;
    ctx.lineWidth=1;
    ctx.strokeRect(x-6,y-7,12,13);
    if(!drawIcon(ctx,name==='AETHER'?'void':name.toLowerCase(),x,y,11)){ctx.fillStyle=mark.color;ctx.fillText(mark.icon,x,y);}
  });
  ctx.restore();
}

function applyElementalStrike(target,elementName,damage,boosted=false,source='ELEMENTAL AUTO ATTACK',projectile=null){
  const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);
  if(!target||target.hp<=0||!spec)return;
  const fresh=(player.elementalAftershock||player.prismCrossfade)&&!(target.elementalEffects?.[elementName]>0)
  &&Object.values(target.elementalEffects||{}).some(n=>n>0);
  addElementalEffect(target,elementName);
  const bonus=(player?.elementalDamageMult||1)*(boosted?1.12:1)*(player.path==='Dominance'?1.3:1);
  applyDamage(target,damage*bonus,spec.color,true,source+' · '+spec.name,false,projectile);
  prismReaction(target,elementName);
  if(fresh&&player.prismCrossfade&&!(relicState().refractionCd>0)){
    const other=nearestRelicTarget(target,145);
    if(other){
      relicState().refractionCd=.9;
      addElementalEffect(other,elementName);
      dashEffect('elemental',other,24,false,target);
      applyDamage(other,player.damage*.55,spec.color,false,'CROSSFADE');
    }
  }
  if(fresh&&player.elementalAftershock&&target.hp>0)applyDamage(target,player.damage*.45,spec.color,false,'ELEMENTAL AFTERSHOCK');
  if(player.fourfoldResonance&&!(relicState().fourfoldCd>0)&&ELEMENTAL_CORE_ELEMENTS.every(({name})=>target.elementalEffects?.[name]>0)){
    relicState().fourfoldCd=1.5;
    relicPulse(target,90,.75*player.fourfoldResonance,'#899aff','FOURFOLD RESONANCE');
  }
  if(elementName==='FIRE'){
    target.burn=Math.max(target.burn||0,boosted?3.8:2.6);
    target.burnStacks=boosted?2:Math.max(1,target.burnStacks||1);
    target.burnDps=Math.max(target.burnDps||0,(boosted?Math.max(9,(player?.damage||10)*.72):9)*(player?.burnMult||1)*(player?.elementalBurnPower||1));
    target.burnFx=0;
    target.burnTick=0;
    target.burnPending=0;
  }else if(elementName==='FROST'){
    if(boosted){
      const alreadyFrozen=(target.frozen||0)>0;
      target.frostStacks=0;
      target.frozen=Math.max(target.frozen||0,2.5);
      target.slow=Math.max(target.slow||0,2.5);
      target.iced=true;
      if(!alreadyFrozen&&enemies.includes(target))notify('CONVERGENCE · INSTANT FREEZE');
      skillFx.push({type:'frostPulse',x:target.x,y:target.y,life:.32,max:.32,radius:(target.r||10)+18,color:'#52dcff'});
    }else{
      target.frostStacks=(target.frostStacks||0)+1+(player?.elementalFrostBonus||0);
      target.slow=Math.max(target.slow||0,1.5);
      target.iced=true;
      if(target.frostStacks>=Math.max(2,5-(player?.elementalFrostBonus||0))){
        target.frostStacks=0;
        target.frozen=Math.max(target.frozen||0,1.25);
        target.slow=Math.max(target.slow||0,1.25);
        if(enemies.includes(target))notify('PRISM FROST · TARGET FROZEN');
      }
    }
  }else if(elementName==='LIGHTNING'&&enemies.includes(target)){
    const chainLimit=(boosted?4:2)+(player?.elementalChainBonus||0);
    const links=enemies.filter(e=>e!==target&&e.hp>0&&withinCoreRange(target,e)&&dist(target,e)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(target,a)-dist(target,b)).slice(0,chainLimit);
    for(const next of links){
      addLightningArc(target,next);
      addElementalEffect(next,'LIGHTNING');
      applyDamage(next,damage*(boosted?.60:.32)*(player?.elementalChainPower||1)*(boosted?1.12:1),spec.color,true,boosted?'CONVERGENCE LIGHTNING CHAIN':'ELEMENTAL LIGHTNING CHAIN');
      burst(next.x,next.y,spec.color,boosted?7:4);
    }
  }else if(elementName==='NATURE'){
    if(boosted&&source==='ELEMENTAL Q')launchElementalVerdantSalvo(target,damage);
    target.vineBound=Math.max(target.vineBound||0,boosted?3.5:1.4);
    target.rooted=Math.max(target.rooted||0,boosted?3.5:1.4);
    if(boosted){
      skillFx.push({type:'natureVine',x:player.x,y:player.y,tx:target.x,ty:target.y,life:.24,max:.24,radius:(target.r||10)+8,color:'#65ed83'});
      skillFx.push({type:'vineImpact',x:target.x,y:target.y,life:.30,max:.30,radius:(target.r||10)+13,color:'#65ed83'});
    }
  }
  burst(target.x,target.y,spec.color,boosted?7:4);
}

function applyElementalAutoSplash(primary,elementName,damage){
  const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);
  if(!primary||!spec)return;
  const radius=64,splashDamage=damage*.45;
  let hits=0;
  for(const e of enemies){
    if(e===primary||e.hp<=0||dist(primary,e)>radius)continue;
    addElementalEffect(e,elementName);
    applyDamage(e,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
    burst(e.x,e.y,spec.color,3);
    hits++;
  }
  if(blackHole&&blackHole!==primary&&!blackHole.inactive&&blackHole.hp>0&&dist(primary,blackHole)<=radius){
    addElementalEffect(blackHole,elementName);
    applyDamage(blackHole,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
    burst(blackHole.x,blackHole.y,spec.color,3);
    hits++;
  }
  burst(primary.x,primary.y,spec.color,5);
  if(hits)skillFx.push({type:'elementalSplash',x:primary.x,y:primary.y,life:.22,max:.22,radius,color:spec.color});
}


// Timers advance on the simulation clock. Delayed attacks are ordinary
// checkpoint fields, with target references restored by the room loader.
function crowCap(){return player.path==='Raven Matriarch'?7:5;}
function scytheReach(){return core.range*(player.sovereign>0?1.4:1);}
// Nevermore extends the blade outward without moving its inner edge.
function scytheEdge(){return core.range*.8;}
function corvusField(type,origin,life,radius,options={}){
  return field(type,origin,life,radius,{corvus:true,...options});
}
function scytheHit(t,power,tag,crit=false,hit=applyDamage){
  if(!(t?.hp>0)||t.inactive)return 0;
  const available=t.hp+Math.max(0,t.shieldHp||0);
  const dealt=hit(t,player.damage*power*(1+(player.scytheBonus||0)),core.color,crit,tag);
  return Math.min(available,dealt||0);
}
function gainCrow(count=1){
  if(player.sovereign>0){
    diveCrows([nearestTarget(CORE_TARGET_RANGE)],count,1);
    return;
  }
  player.crows=Math.min(crowCap(),player.crows+count);
}
function rememberWound(amount){
  // Store the fraction at hit time so later hull upgrades and healing
  // cannot change the value of an earlier wound.
  const progress=player.grudge+amount*20/player.maxHp;
  const whole=Math.floor(progress+1e-9);
  player.grudge=Math.max(0,progress-whole);
  if(whole)gainCrow(whole);
}
function brandTarget(t){
  t.ravenBrandStacks=Math.min(3,ravenBrandStacks(t)+1);
  t.ravenBrandTime=6;
}
function tickRavenBrand(t,dt){
  if(!(t.ravenBrandTime>0))return;
  if(t.ravenBrandTime>dt+1e-9)t.ravenBrandTime-=dt;
  else t.ravenBrandTime=t.ravenBrandStacks=0;
}

// Prioritize Brand count, then aim and proximity. Retribution cycles
// through marked targets. Nevermore fans out to unmarked hulls as well.
function crowTargets(preferred,includeUnmarked=false){
  const targets=[];
  function consider(t){
    if(!t||t.inactive||t.delusion>0||t.dead||!(t.hp>0)||!withinCoreRange(player,t))return;
    if(includeUnmarked||ravenBrandStacks(t))targets.push(t);
  }
  for(const t of enemies)if(t!==blackHole)consider(t);
  consider(blackHole);
  if(targets.length){
    return targets.sort((a,b)=>ravenBrandStacks(b)-ravenBrandStacks(a)||
      Number(b===preferred)-Number(a===preferred)||dist(player,a)-dist(player,b));
  }
  if(includeUnmarked)return [];
  const fallback=preferred?.hp>0&&!preferred.inactive&&!(preferred.delusion>0)&&!preferred.dead&&withinCoreRange(player,preferred)?
    preferred:nearestTarget(CORE_TARGET_RANGE);
  return fallback&&!fallback.dead?[fallback]:[];
}

function diveCrows(targets,count,power,source='single',wave=0){
  if(!targets[0])return;
  for(let i=0;i<count;i++){
    const a=player.orbitTime*2+i*2*Math.PI/count;
    const start={x:player.x+Math.cos(a)*56,y:player.y+Math.sin(a)*48};
    const target=targets[i%targets.length];
    // A wave that kills every target on cast still lands at their last
    // positions. Keep coordinates separate from checkpoint target links.
    const landing=wave?{tx:target.x,ty:target.y}:null;
    corvusField('crowDive',start,.25+.024*i,16,{target,power,side:i%2?1:-1,...landing,wave,
      flockIndex:source==='single'?null:i});
  }
}

function retributionRadius(stacks){
  return (player.paleMoon?152:112)+16*stacks;
}
function queueRetribution(target,wave=0){
  const stacks=ravenBrandStacks(target);
  corvusField('retribution',target,.44,retributionRadius(stacks),{target,wave,stacks});
}
function retribution(target,count){
  const flock=crowTargets(target);
  if(flock.length){
    diveCrows(flock,count,.6,'retribution');
    queueRetribution(flock[0]);
  }
  if(player.mourningBell)addEnergy(12);
  notify('RETRIBUTION');
}

// Every branded target struck by the opening burst or a wave impact
// calls down one finisher. The wave itself supplies the crows.
function triggerRoyalStrike(target,wave){
  if(!ravenBrandStacks(target)||target.royalStrike===wave)return;
  target.royalStrike=wave;
  queueRetribution(target,wave);
  if(player.mourningBell&&player.bellWave!==wave){
    player.bellWave=wave;
    addEnergy(12);
  }
}

function landCrow(f){
  const t=f.target;
  if(!t&&f.tx===undefined)return;
  const center=t||{x:f.tx,y:f.ty};
  const stacks=f.flockIndex!=null?ravenBrandStacks(t):0;
  const radius=52+8*stacks;
  if(f.wave)liveTargets(center,radius,e=>triggerRoyalStrike(e,f.wave));
  if(t){
    const bonus=player.blackRain&&t.hp<t.maxHp*.5?.35:0;
    applyDamage(t,player.damage*(f.power+bonus+.10*stacks),core.color,false,'VIPER STRIKE');
  }
  const matriarch=player.path==='Raven Matriarch'&&player.ascension>=15 ? .30 : 0;
  // Only the Matriarch bonus also hits the central target.
  const splash=matriarch+(f.wave ? .30 : 0)+.05*stacks;
  if(splash)areaStrike(center,radius,matriarch,'SHADOW BURST',core.color,splash);
}

// Multiple branded hulls can overlap. Each victim takes one slash and,
// with Funeral Eclipse, one execution from the same cast.
function hitRetributionArea(f,execution=false){
  const key=execution?'executionWave':'slashWave';
  const power=(player.paleMoon?3:2.2)+.20*(f.stacks||0);
  liveTargets(f,f.radius,t=>{
    // A branded anchor gets its own stack-scaled slash, even when a
    // weaker neighbor's overlapping slash resolves earlier in the frame.
    if(f.wave&&!execution&&t.royalStrike===f.wave&&t!==f.target)return;
    if(f.wave&&t[key]===f.wave)return;
    if(f.wave)t[key]=f.wave;
    if(execution)scytheHit(t,t.hp<t.maxHp*.25?3.6:1.8,'EXECUTION SCYTHE');
    else scytheHit(t,power,'RETRIBUTION');
  });
}

function castRavenVeil(){
  const owned=equippedExclusives().size;
  player.skillActive=owned>=4?1.8:1.2;
  player.veilWindow=.5;
  player.reversal=owned>=7;
  player.counterFlash=0;
  // The training arena never deals hull damage. Simulate an incoming
  // strike so the counter can be practised without leaving Flight School.
  if(drill)perfectCounter();
}
function perfectCounter(sourceId){
  player.veilWindow=0;
  player.counterFlash=.36;
  player.reapCooldown=0;
  player.siphonTime=5;
  recoverCorvus(player.maxHp*.02);
  gainCrow(player.reversal?3:2);
  if(player.nightWatch)player.skillCooldown=Math.max(0,player.skillCooldown-1.5);
  const radius=scytheReach(),power=player.reversal?4:2;
  liveTargets(player,radius,t=>scytheHit(t,power,'PERFECT COUNTER'));
  const cut=corvusField('counterCut',player,.3,radius);
  // A ranged counter follows the shooter alone. The local sweep already
  // covers any hull touching it, including a large boss at the boundary.
  if(sourceId){
    const shooter=sourceId==='singularity'?blackHole:enemies.find(e=>e.id===sourceId);
    const distance=shooter?dist(player,shooter):Infinity;
    if(shooter&&!shooter.inactive&&distance<=CORE_TARGET_RANGE){
      // Keep the counter aligned with the incoming shot after contact.
      cut.angle=Math.atan2(shooter.y-player.y,shooter.x-player.x);
      cut.distance=distance;
      if(shooter.hp>0&&distance>radius+(shooter.r||0)){
        scytheHit(shooter,power,'PERFECT COUNTER');
        corvusField('hunterCut',shooter,.25,56,{side:shooter.x<player.x?-1:1});
      }
    }
  }
  sfx('guard_break');
  notify('PERFECT COUNTER');
  updateUI();
}
function corvusDash(x,y){
  const count=equippedExclusives().size;
  if(player.afterflight&&player.sovereign>0)gainCrow();
  if(!count)return;
  // The rift is the only dash visual. This field tracks path hits only.
  const f=corvusField('featherstep',{x,y},1.2,14,{tx:player.x,ty:player.y,serial:++player.corvusSerial});
  let crossed=false;
  liveTargets(player,116,t=>{
    if(pointSegmentDistance(t.x,t.y,x,y,f.tx,f.ty)<=player.r+(t.r||0))crossed=true;
  });
  if(count>=3&&crossed)gainCrow();
}

function corvusLifestealRate(){
  return .01+(player.carrionCall ? .0025 : 0)+(player.blackRain ? .0025 : 0);
}

function corvusHealingMultiplier(){
  const vigil=player.vigil&&player.hp<player.maxHp*.5;
  return 1.2+(vigil ? .1 : 0)+(player.mourningBell ? .1 : 0);
}

// Apply bonuses after the base caps so Gentle Light also helps on a
// saturated hit. Only credit Solace for extra HP actually restored.
function recoverCorvus(amount,quiet=false){
  if(!(amount>0)||!(player.hp>0))return;
  const base=amount*corvusHealingMultiplier();
  const light=companionHealingMultiplier();
  const restored=applyHullRecovery(base*light,quiet);
  if(light>1&&restored>base)recordCombatMetric('companionHealing',restored-base);
}

// All targets share one second of lifesteal. Store the remaining fraction
// so changing the rate or Max HP never grants a fresh allowance.
function corvusLifesteal(damage){
  if(!(damage>0)||!(player.hp>0)||!(player.maxHp>0))return;
  const ready=player.drainReady??1;
  if(ready<=0)return;
  const rate=corvusLifestealRate();
  const cap=player.maxHp*rate;
  const heal=Math.min(ready*cap,damage*rate);
  player.drainReady=Math.max(0,ready-heal/cap);
  // A single feedback burst covers a volley. HP and metrics update on every hit.
  const quiet=player.orbitTime<player.nextDrainFx;
  if(!quiet)player.nextDrainFx=player.orbitTime+.25;
  recoverCorvus(heal,quiet);
}

// Only a connecting combo finisher can spend a Perfect Counter. Its
// delayed phantoms share the same cap, even if another swing starts.
function finisherBudget(){
  const empowered=player.siphonTime>0;
  player.siphonTime=0;
  player.reapCooldown=1;
  const budget={id:++player.corvusSerial,rate:empowered?.16:.08,
    left:player.maxHp*(empowered?.04:.02),life:.55};
  player.swingHeals.push(budget);
  return budget;
}
function siphonStrike(budget,damage,phantom=false){
  if(!budget||damage<=0||budget.left<=0)return;
  const heal=Math.min(budget.left,damage*budget.rate*(phantom?.3:1));
  budget.left-=heal;
  recoverCorvus(heal);
}
function edgePower(base,outer){
  return outer?base*1.25+(player.path==='Dread Reaper'?.45:0):base;
}
function slashArc(origin,swing,kind,hit=applyDamage){
  const {radius,angle,power,sign,third}=swing;
  const phantom=kind==='phantom',primary=kind==='primary';
  // Only staggered Side Cannon follow-ups need a direction for Homing
  // Guidance. All main swings and the synchronized third hit are circular.
  const directional=phantom&&!third;
  const half=directional?Math.PI*.42:Math.PI;
  const tag=primary?'REAPING CRESCENT':phantom?'PHANTOM SCYTHE':kind==='echo'?'REAPING CRESCENT':'SHADOW SLASH';
  const powerScale=phantom ? .25 : kind==='shadow' ? .8 : 1;
  let damage=0,edgeHit=false;
  liveTargets(origin,radius,t=>{
    const d=dist(origin,t);
    if(d>radius)return;
    if(directional&&Math.cos(Math.atan2(t.y-origin.y,t.x-origin.x)-angle)<Math.cos(half))return;
    const outer=d>=scytheEdge();
    // Apply the secondary hit penalty once, including the edge bonus.
    const amount=edgePower(power,outer)*powerScale*(t===swing.target ? 1 : .75);
    const dealt=scytheHit(t,amount,tag,primary,hit);
    // Only the real basic swing applies Brand, after its damage resolves.
    if(primary&&dealt>0&&t.hp>0)brandTarget(t);
    damage+=dealt;
    if(outer&&dealt>0)edgeHit=true;
    if(primary&&player.blackTide&&t!==blackHole&&!t.isBoss&&!t.isMiniBoss&&d>0){
      const pull=Math.min(24,Math.max(0,radius*.84-d));
      t.x+=(t.x-origin.x)*pull/d;
      t.y+=(t.y-origin.y)*pull/d;
    }
  });
  corvusField('reapingArc',origin,phantom?.21:third?.38:.32,radius,{angle,half,sign,kind,third,edge:scytheEdge()});
  if(primary&&third&&damage>0&&!(player.reapCooldown>0)){
    const budget=finisherBudget();
    swing.budget=budget.id;
    player.orbitBudget=budget.id;
    siphonStrike(budget,damage);
  }else if(phantom&&swing.budget){
    siphonStrike(player.swingHeals.find(b=>b.id===swing.budget),damage,true);
  }
  if(primary&&edgeHit){
    if(player.pinion)addEnergy(2);
    if(third)gainCrow(player.path==='Dread Reaper'?2:1);
  }
}
function reapCrescent(target,angle,hit,echo=false){
  const step=(player.swingCount+(echo?2:0))%3;
  const third=step===2;
  // Delayed repeats keep the original target even if the pilot changes aim.
  const swing={target,radius:scytheReach(),angle,sign:step===1?-1:1,
    power:[.95,1.05,1.65][step],third};
  if(echo){
    slashArc(player,swing,'echo',hit);
    return;
  }
  player.lastSlashPower=swing.power;
  player.wingTime=.38;
  // Spend only the flock ready before the swing. Its own edge reward
  // starts the next flock, but the fresh Brands guide this one.
  const spent=target&&player.crows===crowCap()?player.crows:0;
  if(spent){
    const matriarch=player.path==='Raven Matriarch';
    player.crows=matriarch&&player.ascension>=15?2:0;
    if(matriarch)player.murderTime=.57;
  }
  if(target)player.swingCount++;
  player.orbitBudget=null;
  slashArc(player,swing,'primary');
  if(spent)retribution(target,spent);
  if(!target)return;
  if(third&&player.path==='Dread Reaper'&&player.ascension>=15)
    corvusField('repeatCut',player,.32,swing.radius,{...swing,kind:'shadow'});
  if(third&&player.voidWeaponPassive==='funeral-eclipse')
    corvusField('shadowCrescent',player,.84,swing.radius+60,{angle,serial:++player.corvusSerial});
  if(player.sovereign>0)return;
  for(let i=0;i<2*player.sideCannons;i++){
    const offset=(i%2?1:-1)*(i<2?.42:.86);
    corvusField('repeatCut',player,third?.14:.085+i*.055,swing.radius,
      {...swing,kind:'phantom',angle:angle+offset,sign:i%2?1:-1});
  }
}

function castNevermore(){
  const owned=equippedExclusives().size;
  player.sovereign=owned>=8?10:8;
  player.lastOmen=owned>=11;
  player.orbitPhase=0;
  player.huntTimers=[.15,.65];
  player.royalPower=1+ultLevel*.18;
  const power=(4.5+.9*player.crows)*player.royalPower;
  player.crows=0;
  const radius=scytheReach(),wave=++player.corvusSerial;
  player.royalWave=wave;
  player.royalDiveIn=.7;
  // Acquire before the burst. Draw the brood above the opening rift.
  const flock=crowTargets(null,true);
  liveTargets(player,radius,t=>{
    triggerRoyalStrike(t,wave);
    applyDamage(t,player.damage*power,core.color,false,'NEVERMORE');
  });
  corvusField('ravenRise',player,.78,radius);
  diveCrows(flock,crowCap(),.6,'nevermore',wave);
  if(player.sunless)gainCrow(2);
  notify('NEVERMORE · RIFT SOVEREIGN');
}
// Keep the opening wave ID throughout the cast. Later arrivals can earn
// a finisher, but existing targets cannot repeat it or refund energy again.
function sustainNevermore(dt){
  player.royalDiveIn=(player.royalDiveIn??.7)-dt;
  if(player.royalDiveIn>1e-9)return;
  const flock=crowTargets(null,true);
  if(!flock.length){
    // Retry soon without banking a volley while the room is empty.
    player.royalDiveIn=.1;
    return;
  }
  // Older mid-cast checkpoints have no stored wave ID.
  player.royalWave??=++player.corvusSerial;
  const wave=player.royalWave;
  const target=flock.find(t=>ravenBrandStacks(t)&&t.royalStrike!==wave)||flock[0];
  diveCrows([target],1,.6,'nevermore',wave);
  player.royalDiveIn+=1;
}
function endNevermore(radius){
  player.sovereign=0;
  liveTargets(player,radius,t=>scytheHit(t,3*player.royalPower,'NEVERMORE FINISH'));
  corvusField('greatScythe',player,.38,radius,{wave:player.royalWave});
  if(player.lastOmen)corvusField('lastOmen',player,.28,radius);
  if(player.requiem)gainCrow(2);
  sfx('guard_break');
}
function orbitScythes(dt){
  const count=player.sideCannons*2;
  if(!count)return;
  const budget=player.orbitBudget&&player.swingHeals.find(b=>b.id===player.orbitBudget);
  player.orbitPhase+=dt*3.4;
  let damage=0;
  for(let i=0;i<count;i++){
    const angle=player.orbitPhase+Math.PI*2*i/count;
    const blade={x:player.x+Math.cos(angle)*148,y:player.y+Math.sin(angle)*148};
    liveTargets(blade,34,t=>{
      const contacts=t.phantomContacts??=[];
      if(contacts[i]>player.orbitTime)return;
      contacts[i]=player.orbitTime+.48;
      damage+=scytheHit(t,(player.lastSlashPower||.95)*.25,'PHANTOM SCYTHE');
    });
  }
  siphonStrike(budget,damage,true);
}
function tickCorvus(dt){
  for(const t of enemies)if(t!==blackHole)tickRavenBrand(t,dt);
  if(blackHole)tickRavenBrand(blackHole,dt);
  player.orbitTime+=dt;
  player.drainReady=Math.min(1,(player.drainReady??1)+dt);
  for(const key of ['veilWindow','counterFlash','wingTime','murderTime','siphonTime','reapCooldown'])
    if(player[key]>0)player[key]=player[key]<=dt+1e-9?0:player[key]-dt;
  if(player.skillActive>0&&player.skillActive<=dt+1e-9){
    player.skillActive=Math.min(player.skillActive,dt);
    if(player.vigil)areaStrike(player,core.range,1.2,'VIGIL');
  }
  for(const budget of player.swingHeals)budget.life-=dt;
  while(player.swingHeals[0]?.life<=0)player.swingHeals.shift();
  if(!(player.sovereign>0))return;
  const radius=scytheReach();
  orbitScythes(dt);
  if(player.sovereign>dt)sustainNevermore(dt);
  if(player.ascension>=20){
    let prior=null;
    for(let i=0;i<2;i++){
      if((player.huntTimers[i]-=dt)>0)continue;
      const target=getPriorityTarget(player,radius,[prior])||nearestTarget(radius);
      if(!target)continue;
      prior=target;
      player.huntTimers[i]=1.2;
      scytheHit(target,1,'SOVEREIGN SCYTHE');
      corvusField('hunterCut',target,.25,54,{side:i?1:-1});
    }
  }
  player.sovereign-=dt;
  if(player.sovereign<=1e-8)endNevermore(radius);
}

// Sweep the complete distance crossed this frame, including a reversal.
// A target may be hit once on each leg, even at the turnaround point.
function advanceCrescent(f,previousLife){
  const progress=life=>Math.max(0,Math.min(2,2*(1-life/f.max)));
  const from=progress(previousLife),to=progress(f.life);
  const distance=u=>f.radius*(1-Math.abs(u-1));
  const dx=Math.cos(f.angle),dy=Math.sin(f.angle);
  for(let leg=0;leg<=1;leg++){
    const lo=Math.max(leg,from),hi=Math.min(leg+1,to);
    if(hi<=lo)continue;
    const ax=f.x+distance(lo)*dx,ay=f.y+distance(lo)*dy;
    const bx=f.x+distance(hi)*dx,by=f.y+distance(hi)*dy;
    const key=leg?'crescentBack':'crescentOut';
    liveTargets(f,f.radius+25,t=>{
      if(t[key]===f.serial||pointSegmentDistance(t.x,t.y,ax,ay,bx,by)>25+(t.r||0))return;
      t[key]=f.serial;
      applyDamage(t,player.damage*.9,core.color,false,'SHADOW CRESCENT');
    });
  }
}
function stepCorvusField(f,dt,previousLife){
  const ends=previousLife>0&&f.life<=0;
  if(f.type==='shadowCrescent')advanceCrescent(f,previousLife);
  if(f.type==='featherstep'){
    liveTargets(f,110,t=>{
      if(t.featherSerial===f.serial||pointSegmentDistance(t.x,t.y,f.x,f.y,f.tx,f.ty)>f.radius+(t.r||0))return;
      t.featherSerial=f.serial;
      applyDamage(t,player.damage*.65,core.color,false,'RIFTSTEP');
    });
  }
  // Normal finishers follow a new target if a dive kills the first.
  // Q finishers stay on their own marked position, including after death.
  if(f.type==='crowDive'||f.type==='retribution'){
    if(!(f.target?.hp>0)||f.target.inactive||f.target.dead){
      if(f.wave&&f.type==='retribution')f.target=null;
      else if(f.type==='retribution'||f.flockIndex!=null){
        const choices=crowTargets(null,!!f.wave);
        f.target=choices.length?choices[(f.flockIndex||0)%choices.length]:null;
      }else f.target=nearestTarget(CORE_TARGET_RANGE);
    }
    if(f.target&&f.tx!==undefined){f.tx=f.target.x;f.ty=f.target.y;}
    if(f.type==='retribution'&&f.target){
      f.x=f.target.x;
      f.y=f.target.y;
      if(!f.wave){
        f.stacks=ravenBrandStacks(f.target);
        f.radius=retributionRadius(f.stacks);
      }
    }
  }
  if(!ends)return;
  switch(f.type){
    case 'repeatCut': {
      if(f.kind==='phantom'&&player.homingProjectiles&&!f.third){
        const target=nearestTarget(f.radius);
        if(target)f.angle=Math.atan2(target.y-player.y,target.x-player.x);
      }
      slashArc(f.kind==='phantom'?player:f,f,f.kind);
      break;
    }
    case 'crowDive':
      landCrow(f);
      break;
    case 'retribution':
      if(!f.target&&!f.wave)break;
      hitRetributionArea(f);
      corvusField('greatScythe',f,.38,f.radius,{wave:f.wave});
      if(player.ascension>=5)corvusField('shadowField',f,3,f.radius);
      if(player.voidWeaponPassive==='funeral-eclipse')corvusField('execution',f,.16,f.radius,{wave:f.wave});
      break;
    case 'execution':
      hitRetributionArea(f,true);
      corvusField('hunterCut',f,.25,f.radius,{side:-1});
      break;
    case 'lastOmen':
      diveCrows([nearestTarget(CORE_TARGET_RANGE)],5,1);
      break;
  }
}


function configureVoidWeaponAutoAttack(target){
  if(!player?.voidWeaponPassive||!target)return;
  const effect=player.voidWeaponPassive;
  if(!['cinder-oath','stillpoint','eventide-array','thunderclap-protocol'].includes(effect))return;
  player.voidWeaponAutoCount=(player.voidWeaponAutoCount||0)+1;
  const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
  if(effect==='eventide-array'&&player.voidWeaponAutoCount>=[5,5,4,4,3][rank-1]){
    player.voidWeaponAutoCount=0;
    player.voidWeaponChargedAttack=true;
    player.voidWeaponChargedTarget=target===blackHole?blackHole:(enemies.filter(e=>e.hp>0&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b))[0]||target);
  }else if(effect==='thunderclap-protocol'&&player.voidWeaponAutoCount>=[6,5,4,3,3][rank-1]){
    player.voidWeaponAutoCount=0;
    player.voidWeaponChargedAttack=true;
    player.voidWeaponChargedTarget=target;
  }else if(effect==='cinder-oath'){
    fireCinderBarrage(bullets,player,heatPriority(target),rank,CORE_TARGET_RANGE);
  }
}

function shoot(){
  // Black Sun suspends Aether's ring pulses and all auto-attack-triggered Void Weapon effects.
  if(blackSunActive())return null;
  const manual=saveData.attackMode==='lmb';
  const aim=manual?movement.takeAim():null;
  if(manual&&!aim)return null;
  let target=getPrimaryAttackTarget(aim);
  if(target?.role==='stalker'&&phaseOut(target)){
    burst(target.x,target.y,target.color,8);
    target=getPrimaryAttackTarget(aim);
  }
  if(!target&&!aim)return null;
  const echoAttackTarget=activeCompanion()?.id==='echo'?target:null;
  player.voidWeaponOnPrimaryAttack=configureVoidWeaponAutoAttack;
  const attack={
    player,
    blackHole,
    reapCrescent,
    relayBolt,
    enemies,
    addEnergy,
    core,
    CORE_TARGET_RANGE,
    aim,
    getPrimaryAttackTarget:()=>target,
    sfx,
    pick,
    ELEMENTAL_CORE_ELEMENTS,
    bullets,
    launchElementalVerdantSalvo,
    natureDrones,
    withinCoreRange,
    dist,
    skillFx,
    rand,
    applyDamage,
    triggerRicochetChain,
    burst,
    pointSegmentDistance,
    W,
    H,
    lasers,
    RICOCHET_LINK_RANGE,
    addLightningArc,
    element,
    energy,
    firePhaseFlowAttack
  };
  const nextShootCd=executeAutoAttack(attack);
  player.voidWeaponOnPrimaryAttack=null;
  if(target&&player.voidWeaponPassive==='general-omega-spindle'){
    player.spindleCount=player.spindleTime>0?(player.spindleCount||0)+1:1;
    player.spindleTime=2;
    if(player.spindleCount>=6){
      player.spindleCount=0;
      const start=bullets.length,beam=player.aetherBeamQueue?.length||0;
      executeAutoAttack({...attack,omegaEcho:true,addEnergy:()=>{},applyDamage:(t,n,color,crit,tag='')=>
        applyDamage(t,n,color,crit,'OMEGA ECHO '+tag)});
      for(let i=start;i<bullets.length;i++)bullets[i].omega=true;
      for(let i=beam;i<(player.aetherBeamQueue?.length||0);i++)player.aetherBeamQueue[i].omega=true;
      burst(player.x,player.y,'#b2eaff',8);
    }
  }
  if(player?.voidWeaponPassive==='eventide-array'&&player.voidWeaponChargedAttack&&core?.id==='nova'&&!skillFx.some(f=>(f.type==='aetherWell'&&f.weaponEnhanced||f.type==='aetherCollapse'&&f.weaponEnhanced)&&f.life>0)){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const target=player.voidWeaponChargedTarget?.hp>0&&!(player.voidWeaponChargedTarget.delusion>0)?player.voidWeaponChargedTarget:enemies.filter(e=>e.hp>0&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b))[0];
    const x=target?.x??player.x,y=target?.y??player.y;
    const radius=[118,132,148,164,184][rank-1]*(1+(player.aetherWellRadiusBonus||0));
    const damage=[2,2.25,2.5,2.75,3][rank-1];
    const duration=2.1+rank*.12;
    // Eventide Array may maintain only one Void Weapon singularity at a time.
    for(let i=skillFx.length-1;i>=0;i--){const fx=skillFx[i];if(fx.type==='aetherWell'&&fx.weaponEnhanced)skillFx.splice(i,1);}
    skillFx.push({
      type:'aetherWell',
      x:Math.max(24,Math.min(W-24,x)),
      y:Math.max(24,Math.min(H-24,y)),
      life:duration,
      max:duration,
      radius,
      color:'#fff0a6',
      damage:player.damage*.18,
      collapseDamage:player.damage*damage*(player.aetherCollapseMult||1),
      tickTimer:.15,
      weaponEnhanced:true
    });
    gainMass();
    sfx('eventide_open',(x-player.x)/CORE_TARGET_RANGE);
    notify(`EVENTIDE ARRAY · SINGULARITY ${rank}/5`);
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
  }else if(player?.voidWeaponPassive==='thunderclap-protocol'&&player.voidWeaponChargedAttack&&core?.id==='flash'){
    const first=player.voidWeaponChargedTarget||getPrimaryAttackTarget();
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const maxJumps=[3,4,5,6,7][rank-1],damage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]),cascadeBonus=[.20,.25,.30,.35,.40][rank-1];
    const hit=new Set();
    let from=first;
    if(first){
      sfx('overload',(first.x-player.x)/CORE_TARGET_RANGE);
      signatures.emit('flash',first,31,player);
      hit.add(first);
      applyDamage(first,damage,'#fff7b0',true,'OVERLOAD CIRCUIT');
      burst(first.x,first.y,'#fff7b0',14);
    }
    for(let n=0;first&&n<maxJumps;n++){
      const next=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&!hit.has(e)&&withinCoreRange(player,e)&&dist(e,from)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(a,from)-dist(b,from))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(blackHole,from)<RICOCHET_LINK_RANGE?blackHole:null);
      if(!next)break;
      if(coreMedia.signatures)signatures.emit('flash',next,25,from,(n+1)*.065);
      else addLightningArc(from,next);
      const jumpDamage=damage*.58*(1+Math.min(3,n+1)*cascadeBonus);
      applyDamage(next,jumpDamage,'#ffe875',true,'OVERLOAD CIRCUIT · CHAIN');
      hit.add(next);
      if(next!==blackHole)burst(next.x,next.y,'#fff4a8',8);
      from=next;
    }
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
  }
  if(nextShootCd!==null&&target&&player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=4)addEnergy(.2);
  if(nextShootCd!==null){
    shootCd=nextShootCd;
    if(player.ascension>=5){
      const focus=core.id==="corvus"&&aim?aim:target||aim;
      combatVisuals.shotAngle=Math.atan2(focus.y-player.y,focus.x-player.x);
      combatVisuals.shotStart=combatVisuals.time;
    }
    combatVisuals.kick=Math.max(combatVisuals.kick,.78);
  }
  if(nextShootCd!==null&&echoAttackTarget&&activeCompanion()?.id==='echo'){
    companionCombatState.hitCount=(companionCombatState.hitCount||0)+1;
    const echoDef=getCompanion('echo');
    if(companionCombatState.hitCount>=(echoDef?.passive.attackThreshold||10)){companionCombatState.hitCount=0;triggerEchoHarmonicBurst(echoDef);}
  }
}


// Bound transient visual work and compact live-effect arrays without per-frame filter allocations.
const MAX_PARTICLES=900;

function pushParticle(p){if(particles.length<MAX_PARTICLES)particles.push(p);}

function compactEffectsByLife(list){
  let write=0;
  for(let read=0;read<list.length;read++){const item=list[read];if(item.life>0)list[write++]=item;}
  list.length=write;
  return list;
}

function burst(x,y,color,n=8){
  for(let i=0;i<n;i++){
    let a=rand(0,Math.PI*2),v=rand(25,170);
    pushParticle({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.2,.65),max:.65,color,size:Math.random()<.7?2:3})
  }
}

function supernovaBurst(x,y,r,color='#aabaff',boss=false){
  const palette=boss?['#ffffff','#aabaff','#bd92ff','#72f6ff','#ff79b8','#ffcf8a']:[color,'#ffffff','#72f6ff','#bd92ff'];
  const count=boss?150:88;
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2,heavy=Math.random()<.22,speed=heavy?rand(190,420):rand(65,270),life=heavy?rand(.65,1.35):rand(.35,.95),c=palette[Math.floor(Math.random()*palette.length)],start=rand(0,Math.max(4,r*.72));
    pushParticle({x:x+Math.cos(a)*start,y:y+Math.sin(a)*start,vx:Math.cos(a)*speed+rand(-24,24),vy:Math.sin(a)*speed+rand(-24,24),life,max:life,color:c,size:heavy?rand(2.5,5.5):rand(1,3.4),drag:.94});
  }
  for(let i=0;i<(boss?3:2);i++)ultFx.push({type:'shockwave',x,y,r:Math.max(8,r*.25),maxR:r*(boss?5.5:4),life:.75+i*.16,max:.75+i*.16,color:palette[i%palette.length]});
  burst(x,y,'#ffffff',boss?35:20);
}

// Coalesce rapid ticks from the same source on the same target. Keep
// critical hits, shield absorption and pilot damage in separate lanes.
function floatDamage(x,y,amount,color,crit=false,tag='',target=null){
  if(!(amount>0))return;
  const shield=tag==='SHIELD',prefix=crit?'CRIT ':tag==='-'?'−':'';
  if(target&&!crit){
    for(let i=damageTexts.length-1;i>=0;i--){
      const d=damageTexts[i];
      if(d.target!==target||d.crit||d.tag!==tag||d.max-d.life>.15)continue;
      d.amount+=amount;
      d.text=prefix+Math.max(1,Math.round(d.amount));
      return;
    }
  }
  const max=crit ? .94 : .72;
  if(damageTexts.length>=64)damageTexts.shift();
  const labelX=x+(shield?-13:crit?9:0)+rand(-3,3);
  const labelY=y-(crit?22:shield?16:7);
  damageTexts.push({
    x:labelX,
    y:damageLabelLane(labelX,labelY,crit),
    vx:shield?-14:crit?11:rand(-6,6),
    vy:crit?-47:-30,
    life:max,
    max,
    amount,
    tag,
    target,
    text:prefix+Math.max(1,Math.round(amount)),
    color,
    crit
  });
}

// Pick a clear row once at spawn, so labels never jump as neighbors fade.
// Four nearby rows bound displacement even in a packed Survival wave.
function damageLabelLane(x,y,crit){
  let occupied=0;
  for(const other of damageTexts){
    if(other.life<.12||Math.abs(other.x-x)>(crit||other.crit?64:32))continue;
    const dy=y-other.y;
    if(dy < -20||dy > 86)continue;
    const separation=crit||other.crit?20:15;
    for(let i=0;i<4;i++){
      if(Math.abs(dy-i*22)<separation)occupied|=1<<i;
    }
    if(occupied===15)break;
  }
  for(let i=0;i<4;i++)if(!(occupied&(1<<i))&&y-i*22>=10)return y-i*22;
  return y;
}

function rainbowCoreColor(offset=0){
  const h=((performance.now()*.12+offset)%360+360)%360/60,c=.7,x=c*(1-Math.abs(h%2-1)),m=.3;
  let rgb=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];
  return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}

function coreTrail(){
  if(!player||!core||(core.id==='corvus'&&dash>0))return;
  if(core.id==='corvus'&&state==='playing'&&!combatVisuals.reduced&&combatVisuals.speed>.08&&Math.random()<.22){
    corvusField('corvusTrail',player,.47,28,{angle:rand(-1,1),ascended:false});
  }
  const color=core.id==='elemental'?rainbowCoreColor(rand(0,100)):(core.color||'#72f6ff');
  pushParticle({x:player.x+rand(-3,3),y:player.y+rand(-3,3),vx:rand(-12,12),vy:rand(-12,12),life:core.id==='nova'?.32:core.id==='remielle'?.26:.22,max:core.id==='nova'?.32:core.id==='remielle'?.26:.22,color,size:core.id==='ember'?3:2});
}

function updateDamageTexts(dt){
  for(const d of damageTexts){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy-=7*dt;d.life-=dt;}
  compactEffectsByLife(damageTexts);
}


function enemyDamageFactor(target){
  // Direct hits, burn and Flash links each apply this factor once per victim.
  const exposure=target.falseSignal>0?getCompanion('siren').basicAttack.bossVulnerability:0;
  return (1-enemyDefense(target)/100)*(1+exposure);
}

function tickEnemyBurn(e,dt){
  e.burn-=dt;
  const dps=(e.burnDps||8)*Math.max(1,e.burnStacks||1);
  if(e.burn<=0){e.burnStacks=0;e.burnDps=0;}
  // Existing burns keep counting down without banking ticks for later.
  if(e.delusion>0){e.burnPending=0;return;}
  const dot=dps*dt*enemyDamageFactor(e)*(1+(player.voidWeaponDamageBonus||0));
  const effective=Math.min(Math.max(0,e.hp),dot);
  trackDamage(effective,'BURN');
  recordCombatMetric('damageDealt',effective);
  e.hp-=dot;
  if(core?.id==='corvus')corvusLifesteal(effective);
  e.burnPending=(e.burnPending||0)+dot;
  e.burnTick=(e.burnTick||0)-dt;
  if(e.burnTick<=0){floatDamage(e.x,e.y,e.burnPending,'#ff9c65',false,'BURN');e.burnPending=0;e.burnTick=.28;}
  e.burnFx=(e.burnFx||0)-dt;
  if(e.burnFx<=0){
    e.burnFx=.12;
    burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ff6b32',2);
    if(Math.random()<.65)burst(e.x+rand(-e.r,e.r),e.y-e.r,'#ffc45c',1)
  }
}

function applyRend(target,stacks){
  target.aetherRendStacks=Math.min(10,(target.aetherRendStacks||0)+stacks);
  if(Number.isFinite(target.damage)){
    if(!Number.isFinite(target.aetherBaseDamage))target.aetherBaseDamage=target.damage;
    target.damage=target.aetherBaseDamage*(1-target.aetherRendStacks*.05);
  }
}

function applyDamage(target,amount,color,allowCrit=true,tag='',forceCrit=false,projectile=null){
  if(!target||amount<=0)return 0;
  // Only enemy-on-enemy hits bypass Delusion. Stop before shields, on-hit
  // effects, damage statistics or lifesteal can register a player hit.
  if(target.delusion>0&&tag!=='COMPANION FALSE ORDERS')return 0;
  // Concealment breaks lock-on. A projectile or area effect can still connect.
  if(target.inactive&&target.role!=='mimic'&&target.role!=='stalker')return 0;
  const appliesAetherRend=/AETHER|BLACK SUN|SINGULARITY SHARD|EVENTIDE ARRAY/i.test(String(tag||''))||(core?.id==='nova'&&target===blackHole);
  if(appliesAetherRend)applyRend(target,player?.aetherRendPulseBonus&&/GRAVITY|STASIS|BLACK SUN/i.test(String(tag||''))?2:1);
  let multiplier=getCompanionDamageAmplification(target,performance.now());
  const isCompanionDamage=String(tag||'').startsWith('COMPANION ');
  if(!isCompanionDamage){
    if((target.echoMarkUntil||0)>performance.now())multiplier*=1.10;
    if(activeCompanion()?.id==='echo'&&(companionCombatState.signatureTimer||0)>0)multiplier*=1.15;
  }
  if((target.aetherRendStacks||0)>0)multiplier*=1+(target.aetherRendStacks||0)*.05;
  if(player?.voidWeaponPassive==='blood-dividend'){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const health=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const cap=[.50,.60,.70,.80,.90][rank-1];
    const bonus=health<.5?[.20,.25,.30,.35,.40][rank-1]:(health-.5)*2*cap;
    multiplier*=1+(player.reprisalTime>0?Math.max(bonus,player.reprisalFloor):bonus);
  }
  if(player?.voidWeaponPassive==='verdant-covenant'){
    const activeDrones=Math.min(4,natureDrones.filter(d=>d.hp>0).length);
    multiplier*=1+activeDrones*([.04,.045,.05,.055,.06][(player.voidWeaponRank||1)-1]||.04);
  }
  if(player?.voidWeaponPassive==='stillpoint'&&(target.frozen||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);
  if(player?.voidWeaponPassive==='cinder-oath'&&(target.burn||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);
  if(player?.voidWeaponPassive==='prism-paradox'){
    const effectNames=Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name);
    const effectCount=Math.min(3,new Set(effectNames).size);
    if(effectCount)multiplier*=1+effectCount*([.065,.08,.095,.11,.125][(player.voidWeaponRank||1)-1]||.065);
  }
  if(target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0)multiplier*=.20;
  if((target.stunned||0)>0)multiplier*=(target.stunDamageTaken||1.25)*(core?.id==='flash'?1+(player?.flashStunDamageBonus||0):1);
  const activeElementCount=core?.id==='elemental'?Object.values(target.elementalEffects||{}).filter(remaining=>remaining>0).length:0;
  if(core?.id==='nature'){
    const activeDrones=Math.min(4,natureDrones.filter(d=>d.hp>0).length);
    if(activeDrones)multiplier*=1+.04*activeDrones;
    if(player?.natureEvergreenCovenant&&activeDrones)multiplier*=1+.06*activeDrones;
  }
  if(core?.id==='flash'&&(target.flashUltVulnerabilityUntil||0)>performance.now()&&/(SOLAR|FLARE|SNOWSTORM|RADIANT FINALE|VERDANT OVERDRIVE|THUNDERFIELD|PRISMATIC CATACLYSM|BLACK SUN|PHASE NOVA|VOIDFLARE|VOID BURST)/i.test(String(tag)))multiplier*=1.25;
  if(core?.id==='frost'&&player?.shatterglass&&target.slow>0)multiplier*=1.15;
  if(core?.id==='ember'&&player?.infernoCrown&&target.burn>0)multiplier*=1.2;
  if((core?.id==='nova'||core?.id==='elemental')&&target.novaVuln>0)multiplier*=1.2;
  if(core?.id==='nova'&&player?.aetherOrbitalResonance&&skillFx.some(fx=>['aetherWell','aetherStasis','aetherBlackSun','aetherUltWell'].includes(fx.type)&&fx.life>0&&dist(target,fx)<(fx.radius||0)))multiplier*=1.15;
  if(core?.id==='ember'&&player?.cinderMark&&(target.burn||0)>0)multiplier*=1.18;
  if(core?.id==='frost'&&player?.shatterProtocol){if((target.frozen||0)>0)multiplier*=1.25;else if((target.slow||0)>0)multiplier*=1.10;}
  if(core?.id==='frost'&&player?.frostFractureBonus&&(target.frozen||0)>0)multiplier*=1+player.frostFractureBonus;
  if(core?.id==='remielle'&&player?.prismatic&&(target.lumineStacks||0)>0)multiplier*=1.15;
  if(player?.lastStand>0&&player.hp<=player.maxHp*.35)multiplier*=1+.15*Math.min(2,player.lastStand);
  if((player?.dashMomentumTimer||0)>0&&(player?.phaseMomentumRank||0)>0)multiplier*=1+.10*Math.min(2,player.phaseMomentumRank);
  if((player?.singularityHunter||0)>0&&(target===blackHole||target.isMiniBoss||target.isFinalBoss))multiplier*=1+.12*Math.min(3,player.singularityHunter);
  // Give Flash a way to spend chain power on an isolated objective.
  if(core?.id==='flash'&&tag==='LIGHTNING'&&(target===blackHole||target.isMiniBoss||target.isBoss)&&
    !enemies.some(e=>e!==target&&e.hp>0&&dist(e,target)<=160))multiplier*=1.45;
  const blade=core?.id==='vengeance'&&String(tag).startsWith('CRIMSON REAVER');
  const harvest=blade?Math.min(3,player.vengeanceRedHarvest||0):0;
  if(harvest)multiplier*=1+.18*harvest;
  if(blade&&player.bloodlettingTimer>0){
    const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    multiplier*=1.20+.4*missing;
  }
  let prismEffectNames=player?.voidWeaponPassive==='prism-paradox'?Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name):[];
  const prismEffectCount=new Set(prismEffectNames).size;
  const prismThreshold=[3,3,2,2,2][Math.max(1,Math.min(5,player?.voidWeaponRank||1))-1];
  const prismDetonation=!(target.detonationCd>0)&&player?.voidWeaponPassive==='prism-paradox'&&prismEffectCount>=prismThreshold&&!/PRISMATIC DETONATION|THERMAL SHOCK|SUPERCONDUCT|WILDFIRE|OVERGROWTH|^CATACLYSM|REACTION ECHO/.test(tag);
  if(prismDetonation)target.detonationCd=2.5;
  const finisher=player?.vengeanceRuthlessPursuit&&tag==='CRIMSON REAVER'&&target.bleedDuration>0&&target.hp<target.maxHp*.3;
  const crit=!!forceCrit||!!finisher||(allowCrit&&Math.random()<(player?.critChance??.12));
  target.lastHitWasCrit=crit;
  if(crit&&player.criticalBattery&&!(player.batteryCd>0)&&!blackSunActive()){
    energy=Math.min(100,energy+2*Math.min(3,player.criticalBattery));
    player.batteryCd=.4;
  }
  if(crit&&player.flashStaticRecall&&tag==='LIGHTNING'){
    player.skillCooldown=Math.max(0,player.skillCooldown-.8);
    if(!(relicState().recallCd>0)){
      const other=nearestRelicTarget(target,160);
      if(other){
        relicState().recallCd=.8;
        addLightningArc(target,other,'chain');
        dashEffect('flash',other,24);
        applyDamage(other,player.damage*.55,'#fff399',false,'STATIC RECALL');
      }
    }
  }
  if(player.closeQuarters&&dist(player,target)<=110)multiplier*=1+.12*player.closeQuarters;
  if(player.natureThornWeave&&target.vineBound>0){
    multiplier*=1.18;
    if(!isCompanionDamage&&!(relicState().thornCd>0)){
      relicState().thornCd=1;
      dashEffect('nature',target,68);
      for(const e of enemies)if(e!==target&&e.hp>0&&dist(e,target)<=68){
        applyDamage(e,player.damage*.5,'#a2ff90',false,'THORN WEAVE');
      }
    }
  }
  if(player.prismCrossfade&&activeElementCount>=2)multiplier*=1.22;
  if(player.aetherTidalLock&&tag==='AETHER TWIN BEAM'&&target.aetherRendStacks>=5){
    multiplier*=1.25;
    if(!(relicState().tidalCd>0)){
      player.skillCooldown=Math.max(0,(player.skillCooldown||0)-.5);
      relicState().tidalCd=1;
      dashEffect('nova',target,84);
      for(const e of enemies)if(e!==target&&e.hp>0&&dist(e,target)<=84)applyRend(e,1);
    }
  }
  if(player.stillwaterFocus&&projectile?.type==='ice'){
    multiplier*=1+.05*player.stillwaterFocus*(target.frozen>0?5:Math.min(5,target.frostStacks||0));
  }
  let critDamageMultiplier=player?.critDamage??1.8;
  if(crit&&core?.id==='frost'){
    const frozenCount=enemies.filter(enemy=>enemy.hp>0&&(enemy.frozen||0)>0).length+(blackHole&&!blackHole.inactive&&blackHole.hp>0&&(blackHole.frozen||0)>0?1:0);
    // Frost and Stillpoint each grant 12 percentage points per frozen enemy.
    critDamageMultiplier+=Math.min(6,frozenCount)*(player.voidWeaponPassive==='stillpoint' ? .24 : .12);
  }
  if(crit&&core?.id==='ember'&&(target.burn||0)>0)critDamageMultiplier+=.25+Math.max(1,level)*.01;
  if(crit&&core?.id==='elemental'&&activeElementCount>0)critDamageMultiplier*=1+.08*Math.min(5,activeElementCount);
  if(crit&&core?.id==='nova'&&tag==='AETHER')critDamageMultiplier+=player?.novaLaserCritBonus||0;
  if(!isCompanionDamage){
    if(crit&&player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=3)critDamageMultiplier+=.05;
    multiplier*=(1+(player.voidWeaponDamageBonus||0))*generalHitBonus(target,crit);
    if(player.path==='Bloodlust'&&player.ascension>=15&&blade&&player.hp<player.maxHp*.5)multiplier*=1+(player.debt||0)*.005;
    if(player.path==='Oblivion'&&/COLLAPSE|SINGULARITY DETONATION/.test(tag))multiplier*=1.2;
  }
  if(target.exposed>0)multiplier*=1.2;
  const impact=amount*multiplier*(crit?critDamageMultiplier:1);
  const dealt=impact*enemyDamageFactor(target);
  let remaining=dealt;
  if(target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0){
    target.breakHp=Math.max(0,(target.breakHp??target.breakMaxHp)-amount*(crit?(player?.critDamage??1.8):1));
    if(target.breakHp<=0){
      target.breakStun=4.5;
      target.breakFlash=1.2;
      target.breakHp=0;
      target.stunned=4.5;
      target.stunDamageTaken=1;
      burst(target.x,target.y,'#ffffff',46);
      skillFx.push({type:'bossShieldPulse',x:target.x,y:target.y,life:1.1,max:1.1,radius:112,color:'#ffffff'});
      sfx('guard_break');
      notify('BREAK STUN · BOSS VULNERABLE');
    }
  }
  const bossBroken=target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)>0;
  if((target.shieldHp||0)>0&&!bossBroken){
    const absorbed=Math.min(target.shieldHp,remaining);
    target.shieldHp-=absorbed;
    remaining-=absorbed;
    if(absorbed>0&&target.shieldHp===0)sfx('aegis_down',(target.x-player.x)/CORE_TARGET_RANGE);
    if(absorbed>0)floatDamage(target.x,target.y,absorbed,'#9f9cff',false,'SHIELD',target);
  }
  const actualHpDamage=Math.max(0,Math.min(Math.max(0,target.hp),remaining));
  recordCombatMetric('damageDealt',actualHpDamage+Math.max(0,dealt-remaining));
  if(String(tag).startsWith('COMPANION '))recordCombatMetric('companionDamageDealt',Math.max(0,actualHpDamage+Math.max(0,dealt-remaining)));
  const applied=actualHpDamage+Math.max(0,dealt-remaining);
  trackDamage(applied,tag,projectile);
  target.hp-=remaining;
  if(harvest){
    // Only actual damage to hull or shields counts. Overkill never grants shield.
    const damageDealt=actualHpDamage+Math.max(0,dealt-remaining);
    grantCombatShield(damageDealt*.02*harvest);
  }
  if(!isCompanionDamage&&dealt>0){
    if(allowCrit||crit||projectile){
      const angle=impactAngle(target,player,projectile);
      if(allowCrit||crit)sfx(crit?'crit':'hit',(target.x-player.x)/CORE_TARGET_RANGE);
      combatVisuals.contact(target,player,crit,color||core?.color,angle,remaining===0);
      // Damage ticks and blocked hits never push. Twin beams already knock back.
      if(actualHpDamage>0&&target!==blackHole&&!drill&&roomType!=='lockdown'&&tag!=='AETHER TWIN BEAM'){
        pushOnHit(target,angle,crit,actualHpDamage);
      }
    }
    // Match only the primary impact. Splash and damage ticks share its sound.
    const passive=player?.voidWeaponPassive;
    if(passive&&tag){
      const pan=(target.x-player.x)/CORE_TARGET_RANGE;
      if(passive==='cinder-oath'&&tag==='INFERNAL BARRAGE')sfx('cinder_burst',pan);
      if(passive==='stillpoint'&&tag==='GLACIAL SHATTER')sfx('ice_shatter',pan);
      if(passive==='verdant-covenant'&&tag==='PREDATORY BLOOM')sfx('bloom',pan);
      if(passive==='blood-dividend'&&tag==='CRIMSON REAVER'&&player.hp!==player.maxHp*.5)sfx('blood_pulse',pan);
    }
    if(!signatures.hit(player,core?.id,target,tag)){
      const effect=core?.id==='flash'&&color===FLASH_BLUE?'flashBlue':core?.id;
      combatVisuals.hit(effect,target,crit,tag);
    }
  }
  floatDamage(target.x,target.y,remaining,color||core?.color||'#eaf5ff',crit,tag,target);
  if(crit)burst(target.x,target.y,color||core?.color||'#fff',5);
  if(core?.id==='flash'&&player?.flashLinkTimer>0&&!String(tag).startsWith('LINK SHARE')){
    const group=target.flashLinkGroup||[];
    for(const linked of enemies){
      if(linked!==target&&linked.hp>0&&!(linked.delusion>0)&&linked.flashLinkedUntil>0&&group.includes(linked.id??linked.flashLinkId)){
        // Share the original hit. Each hull mitigates its portion once.
        const share=Math.min(linked.hp,impact*.42*enemyDamageFactor(linked));
        trackDamage(share,'LINK SHARE');
        recordCombatMetric('damageDealt',share);
        linked.hp-=share;
        floatDamage(linked.x,linked.y,share,'#ffe875',false,'LINK SHARE',linked);
        addLightningArc(target,linked);
      }
    }
  }
  if(applied>0&&!isCompanionDamage){
    if(core?.id==='corvus')corvusLifesteal(applied);
    if(player.voidWeaponPassive==='general-singularity-forge')stackForge(target,tag,projectile);
    if(projectile?.natureDroneShot&&player.sporeBurst){
      const state=relicState();
      state.spores=((state.spores||0)+1)%4;
      if(!state.spores)areaStrike(target,90,.55,'SPORE BURST');
    }
    ascendedHit(target,tag,projectile);
    target.lastHitWasCrit=crit;
  }
  if(prismDetonation){
    sfx('prism_burst',(target.x-player.x)/CORE_TARGET_RANGE);
    const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
    const detonationDamage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]);
    const spreadRange=82,spectrumTint='#899aff';
    const spreadTargets=enemies.filter(nearby=>nearby!==target&&nearby.hp>0&&dist(nearby,target)<=spreadRange);
    if(coreMedia.signatures){
      signatures.emit('elemental',target,46);
      for(let i=0;i<Math.min(6,spreadTargets.length);i++)signatures.emit('elemental',spreadTargets[i],19,target);
    }else skillFx.push({type:'prismDetonation',x:target.x,y:target.y,life:.32,max:.32,radius:spreadRange,color:spectrumTint,targets:spreadTargets.slice(0,6).map(nearby=>({x:nearby.x,y:nearby.y}))});
    ultFx.push({type:'shockwave',x:target.x,y:target.y,r:4,maxR:spreadRange,life:.3,max:.3,color:spectrumTint});
    if(target.hp>0)applyDamage(target,detonationDamage,spectrumTint,false,'PRISMATIC DETONATION');
    for(const nearby of spreadTargets){
      for(const effectName of prismEffectNames){if(!(nearby.elementalEffects||{})[effectName])addElementalEffect(nearby,effectName);}
      burst(nearby.x,nearby.y,spectrumTint,3);
      if(!coreMedia.signatures)skillFx.push({type:'prismDetonationHit',x:nearby.x,y:nearby.y,life:.28,max:.28,color:spectrumTint});
    }
    burst(target.x,target.y,'#fff0ff',8);
  }
  return dealt
}


function coreSkillCooldown(){
  return Math.max(5,(core?.id==='corvus'?12:core?.id==='vengeance'?16:core?.id==='ember'?14:core?.id==='frost'?16:core?.id==='remielle'?13:core?.id==='elemental'?Math.max(7,16-(player?.elementalCooldownBonus||0)):core?.id==='nova'?13:11)-(player?.skillLevel||0)*1.5)*cooldownFactor()*(player?.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1)
}

function useCoreSkill(){
  if(!trainingAction("skill")||(drill&&state!=="playing"))return;
  if(state==='paused'&&pausedFrom==='playing'&&player&&core){pendingCoreSkill=true;notify('CORE SKILL QUEUED FOR RESUME');return;}
  if(state!=='playing'||!player||!core)return;
  if(core.id==='nova'&&recastAbility(false))return;
  if(core.id==='nature'){
    const droneCap=player.natureDroneCap||2;
    natureDrones=natureDrones.filter(d=>d.hp>0);
    if(natureDrones.length&&!natureDrones.some(d=>d.type==='support')){
      const promoted=natureDrones[0];
      promoted.type='support';
      promoted.maxHp=droneHull('support');
      promoted.hp=Math.min(promoted.hp,promoted.maxHp);
    }
    player.natureDrones=natureDrones;
    if(natureDrones.length>=droneCap){
      if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}
      player.natureDroneCharges--;
      player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;
      const eligible=natureDrones.filter(d=>d.hp>0);
      eligible.forEach(d=>{d.empowerTimer=12;});
      burst(player.x,player.y,'#baffc5',24);
      if(player.voidWeaponPassive==='general-axiom-engine')player.axiomTime=3;
      combatVisuals.cast(core.id,player);
      castExclusive('E');
      playCoreSound(core.id,'skill');
      notify('VERDANT RESONANCE · DRONE DAMAGE +25% · HEALING +25% · 12s');
      updateUI();
      return;
    }
    if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}
  }
  if(core.id!=='nature'&&(player.skillCooldown||0)>0){indicateUnavailable(hud.skillHud);return;}
  if(core.id==='remielle'&&(player.skillActive||0)>0){restorePhaseFlowStats();}
  const lv=player.skillLevel||0;
  if(core.id==='nature'){player.skillCooldown=0;player.natureDroneCooldown=0;}else player.skillCooldown=coreSkillCooldown();
  player.skillActive=core.id==='nature'?0:core.id==='ember'?5.5+lv*1.25:core.id==='frost'?12:core.id==='remielle'?6.5+lv*1.1+(player.phaseFlowBonus||0)+(player.phaseFlowDuration||0)*.8+(player.remielleSkillRelic||0)*.7:core.id==='elemental'?0:core.id==='flash'?8:core.id==='vengeance'?8:core.id==='nova'?10:0;
  player.skillRingTick=0;
  const skillEnergy=15;
  addEnergy(skillEnergy);
  notify(`CORE SKILL · +${skillEnergy} ENERGY`);
  drill?.record("skill");
  if(player.voidWeaponPassive==='general-axiom-engine')player.axiomTime=3;
  combatVisuals.cast(core.id,player);
  playCoreSound(core.id,'skill');
  if(core.id==='corvus')castRavenVeil();
  else if(core.id==='vengeance'){
    const bloodCost=Math.round(player.hp*.30);
    if(player.voidWeaponPassive==='blood-dividend'){
      const rank=player.voidWeaponRank||1;
      player.reprisalFloor=Math.max(0,2*player.hp/player.maxHp-1)*(.4+.1*rank);
      player.reprisalTime=6;
    }
    const spent=Math.min(player.hp-1,bloodCost);
    player.hp-=spent;
    addDebt(Math.ceil(100*spent/player.maxHp));
    player.bloodlettingTimer=12;
    player.skillActive=12;
    player.skillCooldown=16*cooldownFactor()*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1);
    const shieldRequested=Math.round(player.maxHp*.30*1.30+(player.path==='Bloodguard'?spent*.5:0));
    const shieldGain=grantVengeanceShield(shieldRequested);
    player.vengeanceShieldCap=player.vengeanceShieldHp;
    player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,12);
    burst(player.x,player.y,'#ff304f',28);
    burst(player.x,player.y,'#ff9baf',14);
    notify(`CRIMSON SURGE · -${spent} HP · +${shieldGain} SHIELD · BASIC ATTACK +${Math.round(20+40*(1-player.hp/player.maxHp))}% · 12s`);
    updateUI();
  }
  else if(core.id==='elemental'){
    player.elementalEmpowerTimer=10;
    relicState().shell=!!player.chromaticShell;
    burst(player.x,player.y,'#ffffff',26);
    for(let i=0;i<ELEMENTAL_CORE_ELEMENTS.length;i++){
      const prism=ELEMENTAL_CORE_ELEMENTS[i],angle=i*Math.PI*2/ELEMENTAL_CORE_ELEMENTS.length;
      burst(player.x+Math.cos(angle)*16,player.y+Math.sin(angle)*16,prism.color,10);
    }
    notify('ELEMENTAL CONVERGENCE · 10s');
  }
  else if(core.id==='ember'){notify(`RING OF FIRE · ${player.skillActive.toFixed(1)}s`);}
  else if(core.id==='frost'){
    player.skillActive=12+(player.frostSkillRelic||0)*.7;
    player.frostEmpowerTimer=player.skillActive;
    player.frostBaseFireRate??=player.fireRate;
    player.fireRate=player.frostBaseFireRate*1.65;
    burst(player.x,player.y,'#e8fdff',24);
    notify(`CRYSTAL ASCENDANCY · +65% ATK SPEED · ${player.skillActive.toFixed(1)}s`);
  }
  else if(core.id==='nature'){
    const droneCap=player.natureDroneCap||2;
    player.natureDroneCharges--;
    player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;
    const haveSupport=natureDrones.some(d=>d.type==='support'&&d.hp>0);
    const type=haveSupport?'dps':'support';
    natureDrones.push({type,x:player.x+(type==='support'?-20:20),y:player.y-16,hp:droneHull(type),maxHp:droneHull(type),angle:rand(0,6.28),attackTimer:.25,healTimer:1,life:Infinity,boost:0});
    player.natureDrones=natureDrones;
    burst(player.x,player.y,'#70e58a',14);
    notify(type==='support'?'SUPPORT DRONE DEPLOYED':'ATTACK DRONE DEPLOYED');
  }else if(core.id==='flash'){
    const stunDuration=(2.8+lv*.45)*(1+(player.flashStunDurationBonus||0));
    const targets=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b));
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole))targets.unshift(blackHole);
    targets.length=Math.min(3,targets.length);
    if(targets.length){
      player.inv=Math.max(player.inv,.45);
      if(player.flashStaticOverload)restoreHull(3*targets.length);
      if(player.stormChaser){
        const cap=dashChargeCapacity();
        player.dashCharges=Math.min(cap,(player.dashCharges||0)+1);
        if(player.dashCharges>=cap)dashCooldown=0;
      }
    }
    for(const e of targets){
      addLightningArc(player,e,'shock');
      if(e!==blackHole)e.stunned=Math.max(e.stunned||0,stunDuration);
      e.stunDamageTaken=1.25;
      applyDamage(e,player.damage*(e===blackHole?2.4:.9)*(1+lv*.18),'#ffe875',true,'STATIC SHOCK');
      burst(e.x,e.y,'#fff8c2',12);
    }
    notify(`STATIC SHOCK · STUNNED TARGETS TAKE 25% MORE DAMAGE`);
  }
  else if(core.id==='remielle'){
    player.phaseFlowTick=.12;
    player.inv=Math.max(player.inv,.25);
    player.phaseFlowBaseCrit=null;
    player.phaseFlowBaseRate=player.fireRate;
    player.phaseFlowBaseSpeed=null;
    player.phaseFlowCritBonus=0;
    player.fireRate*=1.25;
    player.skillShield=player.skillActive;
    player.skillShieldMax=Math.round(player.maxHp*.25);
    player.skillShieldHp=player.skillShieldMax;
    burst(player.x,player.y,core.color,22);
    notify(`PRISM FLIGHT · +25% SPEED · SHIELD ${player.skillShieldMax}`,2);
  }
  else if(core.id==='nova'){
    const x=player.x,y=player.y;
    const radius=(142+lv*10)*(1+(player.aetherWellRadiusBonus||0));
    const stasisBonus=Math.min(1.8,player.aetherStasisBonus||0),wellDurationBonus=Math.min(2.4,player.aetherWellDurationBonus||0);
    skillFx.push({
      type:'aetherStasis',
      x,
      y,
      originX:x,
      originY:y,
      vx:0,
      vy:0,
      life:10+stasisBonus+wellDurationBonus,
      max:10+stasisBonus+wellDurationBonus,
      radius,
      color:'#fff0a6',
      damage:player.damage*(.20+lv*.045),
      collapseDamage:player.damage*(1.15+lv*.20)*(player.aetherCollapseMult||1),
      tickTimer:.2,
      phase:'stasis',
      weaponEnhanced:false,
      stasisBonus,
      wellDurationBonus
    });
    burst(x,y,'#fff0a6',24);
    burst(x,y,'#08070a',12);
    notify('EVENT HORIZON · RECAST E TO LAUNCH',2);
  }
  castExclusive('E');
  updateUI();
}

function shatterCrystalArrow(target,arrow){
  skillFx.push({type:'frostEmpoweredBurst',x:target.x,y:target.y,life:.32,max:.32,radius:34});
  const damage=arrow.damage*(player.voidWeaponPassive==='stillpoint' ? .50 : .45);
  for(const nearby of enemies){
    if(nearby===target||nearby.hp<=0||dist(target,nearby)>(nearby.r||8)+68)continue;
    applyDamage(nearby,damage,'#baf6ff',false,'CRYSTAL SPLINTER',true);
    nearby.slow=Math.max(nearby.slow||0,1.4);
    nearby.frostStacks=Math.min(5,(nearby.frostStacks||0)+1);
  }
}

function snowstormPulseDamage(){
  return player.damage*(.34+(player.ultLevel||0)*.08)*(player.frostStormPower||1);
}

function tickSnowstorm(dt){
  const elapsed=Math.min(player.frostStormTimer,dt);
  player.frostStormTimer-=elapsed;
  player.frostStormTick=(player.frostStormTick||0)+elapsed;
  // One pulse per second, even when the last frame crosses the expiry boundary.
  while(player.frostStormTick>=1-1e-8){
    player.frostStormTick=Math.max(0,player.frostStormTick-1);
    const damage=snowstormPulseDamage();
    for(const e of enemies){
      if(e.hp>0&&!e.inactive)applyDamage(e,damage,'#dffbff',false,'SNOWSTORM');
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0)applyDamage(blackHole,damage,'#dffbff',false,'SNOWSTORM');
  }
  if(player.frostStormTimer<1e-8)player.frostStormTimer=0;
}

function applyAetherPulse(target,damage,tag){
  applyDamage(target,damage,'#fff0a6',false,tag);
  if(player.aetherSlowFieldRank>0)target.aetherFieldSlowTimer=1.2;
}

function enemyMoveFactor(e,dt){
  // Aether's field slow has its own duration. Do not replace stronger Chill or roots.
  if(e.aetherFieldSlowTimer>0)e.aetherFieldSlowTimer=Math.max(0,e.aetherFieldSlowTimer-dt);
  if(e.frozen>0||e.stunned>0||e.vineBound>0)return 0;
  if(e.slow>0)return .55;
  if(core?.id==='corvus'&&skillFx.some(f=>f.type==='shadowField'&&f.life>0&&dist(e,f)<=f.radius+(e.r||0)))return .7;
  if(e.aetherFieldSlowTimer>0)return .8;
  return survival?.event?.haste??(survival?.event?.kind==='rush'?1.2:1);
}


function updateCoreSkill(dt){
  if(!player||!core)return;
  tickPerkTimers(player,dt);
  // Boss curse markers share the simulation clock, so they freeze on pause.
  if(player.burn>0)player.burn=Math.max(0,player.burn-dt);
  if(player.frozen>0)player.frozen=Math.max(0,player.frozen-dt);
  if(player.slow>0)player.slow=Math.max(0,player.slow-dt);
  if(player.bound>0)player.bound=Math.max(0,player.bound-dt);
  if(core.id==='corvus')tickCorvus(dt);
  tickAscendedFields(dt);
  clampVengeanceShields();
  player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-dt);
  player.frostEmergencyTimer=Math.max(0,(player.frostEmergencyTimer||0)-dt);
  if(player.frostEmergencyTimer<=0)player.frostEmergencyShield=0;
  player.frostEmpowerTimer=Math.max(0,(player.frostEmpowerTimer||0)-dt);
  if(player.skillCooldown>0)player.skillCooldown=Math.max(0,player.skillCooldown-dt);
  if(core.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)player.elementalEmpowerTimer=Math.max(0,player.elementalEmpowerTimer-dt);
  if(player.skillActive>0){
    player.skillActive=Math.max(0,player.skillActive-dt);
    if(player.skillActive===0&&core.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){
      player.maxHp+=player.bloodlettingMaxHpPenalty;
      player.bloodlettingMaxHpPenalty=0;
      player.bloodlettingTimer=0;
      player.hp=Math.min(player.hp,player.maxHp);
      burst(player.x,player.y,'#ff304f',12);
      notify('BLOODLETTING ENDED · Max HP RESTORED');
      updateUI();
    }
    if(player.skillActive===0&&player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined){restorePhaseFlowStats();updateUI();}
    if(player.skillActive===0&&core.id==='frost'&&player.frostBaseFireRate!==undefined){player.fireRate=player.frostBaseFireRate;delete player.frostBaseFireRate;updateUI();}
    if(core.id==='ember'){
      player.skillRingTick-=dt;
      if(player.skillRingTick<=0){
        player.skillRingTick=.48;
        const radius=emberRadius(player);
        let ringHit=false;
        for(const e of enemies){
          if(e.hp>0&&dist(player,e)<radius+e.r){
            ringHit=true;
            applyDamage(e,player.damage*(.62+(player.skillLevel||0)*.20)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');
            e.burn=Math.max(e.burn||0,1.5);
            e.burnDps=Math.max(e.burnDps||0,(8+(player.skillLevel||0)*3+(player.emberSkillRelic||0)*4)*(player.burnMult||1));
            e.burnFx=0;
            e.burnTick=0;
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<radius+blackHole.r){
          ringHit=true;
          ignite(blackHole);
          applyDamage(blackHole,player.damage*(.42+(player.skillLevel||0)*.12)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');
        }
        if(ringHit&&player.sunfireReservoir)addEnergy(player.sunfireReservoir);
      }
    }else if(core.id==='remielle'){
      player.phaseFlowTick=(player.phaseFlowTick||0)-dt;
      if(player.phaseFlowTick<=0){
        const baseInterval=Math.max(.20,.42-(player.skillLevel||0)*.035);
        const upgradedInterval=baseInterval/(1+(player.phaseFlowCadence||0)*.12);
        player.phaseFlowTick+=upgradedInterval;
        const strikes=1+Math.min(3,player.phaseFlowExtraStrikes||0);
        for(let strike=0;strike<strikes;strike++)firePhaseFlowAttack(strikes>1?`PRISM FLIGHT ${strike+1}/${strikes}`:'PRISM FLIGHT');
      }
    }
  }
  if(core.id==='frost'&&(player.skillActive||0)>0){
    player.frostFieldTick=(player.frostFieldTick||0)-dt;
    if(player.frostFieldTick<=0){
      player.frostFieldTick=.45;
      const radius=frostRadius(player);
      for(const e of enemies){
        if(e.hp>0&&dist(player,e)<radius+e.r){
          e.frostStacks=Math.min(4,(e.frostStacks||0)+1);
          e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
          e.iced=true;
          burst(e.x,e.y,'#8cecff',3);
        }
      }
      skillFx.push({type:'frostPulse',x:player.x,y:player.y,life:.22,max:.22,radius,color:'#8cecff'});
    }
  }
  if(core.id==='flash'&&(player.skillActive||0)>0){
    player.flashLinkTimer=Math.max(0,(player.flashLinkTimer||0)-dt);
    for(const e of enemies){if(e.flashLinkedUntil>0)e.flashLinkedUntil=Math.max(0,e.flashLinkedUntil-dt)}
    if(player.flashLinkTimer<=0)player.flashLinkTargets=[];
  }
  if((player.flashFieldTimer||0)>0){
    player.flashFieldTimer=Math.max(0,player.flashFieldTimer-dt);
    player.flashFieldTick=(player.flashFieldTick||0)-dt;
    if(player.flashFieldTick<=0){
      player.flashFieldTick=.62/(player.flashQSpeed||1);
      const target=pick(enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)))||(!blackHole?.inactive&&blackHole?.hp>0?blackHole:null);
      if(target){
        const strikeDmg=player.damage*(.72+ultLevel*.12)*(player.flashFieldPower||1)*(player.flashQPower||1);
        addLightningArc({x:target.x,y:0},target,'thunder');
        applyDamage(target,strikeDmg,FLASH_BLUE,true,'THUNDERFIELD');
        burst(target.x,target.y,FLASH_BLUE,9);
        const hit=[target];
        let from=target;
        for(let jump=0;jump<2;jump++){
          const next=getPriorityTarget(from,155,hit);
          if(!next)break;
          addLightningArc(from,next,'thunderChain');
          applyDamage(next,strikeDmg*.48,FLASH_BLUE,false,'THUNDERFIELD CHAIN');
          burst(next.x,next.y,FLASH_BLUE,5);
          hit.push(next);
          from=next;
        }
      }
    }
  }
  if((player.frostStormTimer||0)>0){
    const frostUltRange=Math.max(W,H)*.8;
    tickSnowstorm(dt);
    player.frostIcicleAngle=(player.frostIcicleAngle||0)+dt*3.8;
    for(let i=0;i<6;i++){
      const angle=player.frostIcicleAngle+i*Math.PI/3;
      const ix=player.x+Math.cos(angle)*82,iy=player.y+Math.sin(angle)*62;
      for(const e of enemies){
        if(e.hp>0&&dist({x:ix,y:iy},e)<=(e.r||8)+15){
          e.frostQMarked=true;
          e.frozen=Math.max(e.frozen||0,8);
          e.slow=Math.max(e.slow||0,8);
          e.iced=true;
        }
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist({x:ix,y:iy},blackHole)<=(blackHole.r||20)+15){
        blackHole.frostQMarked=true;
        blackHole.frozen=Math.max(blackHole.frozen||0,8);
      }
    }
    if(player.frostStormTimer<=0){
      if(player.ascension>=5)liveTargets(player,Infinity,t=>{
        if(player.ascension>=20)t.frozen=Math.max(t.frozen||0,2.5);
        if(t.fracture>0)fractureHit(t,0,true);
      });
      const finisher=player.damage*(2.2+(player.ultLevel||0)*.35)*(player.frostStormPower||1);
      let hitCount=0;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const frozen=(e.frozen||0)>0||!!e.frostQMarked;
        applyDamage(e,finisher*(frozen?1.5:1),'#dffbff',false,'GLACIAL CATASTROPHE');
        e.frostQMarked=false;
        e.frostStacks=0;
        e.frozen=Math.max(e.frozen||0,2.5+(player.ultLevel||0)*.25);
        e.slow=Math.max(e.slow||0,e.frozen);
        e.iced=true;
        skillFx.push({type:'glacialDetonation',x:e.x,y:e.y,life:.7,max:.7,radius:90});
        burst(e.x,e.y,'#e8fdff',24);
        hitCount++;
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0){
        const frozen=(blackHole.frozen||0)>0||!!blackHole.frostQMarked;
        applyDamage(blackHole,finisher*(frozen?1.5:1),'#e8fdff',false,'GLACIAL CATASTROPHE');
        blackHole.frostQMarked=false;
        burst(blackHole.x,blackHole.y,'#e8fdff',32);
      }
      skillFx.push({type:'frostShatter',x:player.x,y:player.y,life:.9,max:.9,radius:Math.min(380,frostUltRange)});
      burst(player.x,player.y,'#e8fdff',64);
      notify(`GLACIAL CATASTROPHE · GLOBAL BURST · ${hitCount} ENEMIES HIT`);
    }
  }
  if(player.skillShield>0){
    player.skillShield=Math.max(0,player.skillShield-dt);
    if(player.skillShield===0){player.skillShieldHp=0;player.skillShieldMax=0;}
    if(core.id==='frost'||core.id==='remielle')updateUI();
  }
  updateSkillFields(dt);
  updateSkillMissiles(dt);
  if(core.id==='frost'||core.id==='remielle')updateUI();
}


function updateSkillFields(dt){
  for(const fx of skillFx){
    const previousLife=fx.life;
    fx.life-=dt;
    advanceField(fx,dt,previousLife);
    if(fx.type==='aetherStasis'&&player.path==='Devourer'&&player.ascension>=15&&fx.phase!=='collapse')
      consumeWells(fx);
    if(fx.type==='frostField'){fx.x=player.x;fx.y=player.y;}
    if(fx.type==='aetherStasis'&&state==='playing'){
      const elapsed=fx.max-fx.life,stasisDuration=5+(fx.stasisBonus||0),remain=Math.max(0,stasisDuration-elapsed);
      if(elapsed<stasisDuration){
        // During stasis the field is anchored to the moving Aether core, not the cast location.
        fx.x=player.x;
        fx.y=player.y;
        fx.phase='stasis';
        fx.tickTimer=(fx.tickTimer||0)-dt;
        for(const e of enemies){
          if(e.hp<=0||dist(e,fx)>fx.radius+(e.r||0))continue;
          e.stunned=Math.max(e.stunned||0,Math.min(remain,dt*1.5));
          e.stunDamageTaken=1;
          if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage,'AETHER EVENT HORIZON STASIS');
        }
        if(fx.tickTimer<=0){
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius+blackHole.r)
            applyAetherPulse(blackHole,fx.damage,'AETHER EVENT HORIZON STASIS');
          fx.tickTimer=.32;
        }
        fx.soundPulseTimer=(fx.soundPulseTimer||0)-dt;
        if(fx.soundPulseTimer<=0){sfx('aether_black_sun_pulse');fx.soundPulseTimer=.92;}
      }else if(elapsed<stasisDuration+4+(fx.wellDurationBonus||0)){
        if(fx.phase!=='moving'){
          fx.phase='moving';
          fx.x=player.x;
          fx.y=player.y;
          // Prefer the singularity, then a boss. Otherwise aim at the densest enemy cluster.
          let aimTarget=blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:null;
          if(!aimTarget)aimTarget=enemies.filter(e=>e.hp>0&&(e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden')).sort((a,b)=>dist(player,a)-dist(player,b))[0]||null;
          let aimX=0,aimY=0;
          if(aimTarget){aimX=aimTarget.x-fx.x;aimY=aimTarget.y-fx.y;}
          else{
            const alive=enemies.filter(e=>e.hp>0);
            let best=null,bestCount=0;
            for(const candidate of alive){
              const group=alive.filter(e=>dist(candidate,e)<=145);
              if(group.length>bestCount){best=group;bestCount=group.length;}
            }
            if(best&&best.length){
              aimX=best.reduce((sum,e)=>sum+e.x,0)/best.length-fx.x;
              aimY=best.reduce((sum,e)=>sum+e.y,0)/best.length-fx.y;
            }
            else{const randomAngle=Math.random()*Math.PI*2;aimX=Math.cos(randomAngle);aimY=Math.sin(randomAngle);}
          }
          const aimLength=Math.hypot(aimX,aimY)||1;
          fx.vx=aimX/aimLength;
          fx.vy=aimY/aimLength;
          burst(fx.x,fx.y,'#fff7cf',14);
        }
        // Anchor the travelling field once it reaches a stationary objective.
        const pinned=blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,fx)<=blackHole.r+12;
        if(!pinned){
          fx.x+=fx.vx*185*dt;
          fx.y+=fx.vy*185*dt;
        }else if(fx.tickTimer<=dt)applyAetherPulse(blackHole,fx.damage*.65,'AETHER EVENT HORIZON GRAVITY');
        if(!roamingSector()){
          fx.x=Math.max(32,Math.min(W-32,fx.x));
          fx.y=Math.max(32,Math.min(H-32,fx.y));
        }
        fx.tickTimer=(fx.tickTimer||0)-dt;
        for(const e of enemies){
          if(e.hp<=0)continue;
          const dx=fx.x-e.x,dy=fx.y-e.y,d=Math.hypot(dx,dy)||1;
          if(d>=fx.radius)continue;
          const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',pull=(boss?64:285*(1+(player.aetherPullStrengthBonus||0)))*(1-d/fx.radius)*dt;
          e.x+=dx/d*pull;
          e.y+=dy/d*pull;
          if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.65:1),'AETHER EVENT HORIZON GRAVITY');
        }
        if(fx.tickTimer<=0)fx.tickTimer=.32;
      }else if(fx.phase!=='collapse'){
        fx.phase='collapse';
        collapseWake(fx);
        sfx('well_collapse',(fx.x-player.x)/CORE_TARGET_RANGE);
        burst(fx.x,fx.y,'#fff7cf',20);
        burst(fx.x,fx.y,'#050509',12);
        skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.72,max:.72,radius:fx.radius,color:'#fff0a6'});
        for(const e of enemies){
          if(e.hp<=0)continue;
          const d=dist(e,fx);
          if(d<fx.radius*1.12){
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,fx.collapseDamage*(boss?2:1)*(1-d/(fx.radius*1.12)*.35),'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,fx)<fx.radius+blackHole.r)applyDamage(blackHole,fx.collapseDamage*2,'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');
      }
    }
    if(fx.type==='aetherBlackSun'&&state==='playing'){
      fx.x=player.x;
      fx.y=player.y;
      // Black Sun grants continuous invulnerability for the entire transformation.
      player.inv=Math.max(player.inv,dt+.05);
      fx.tickTimer=(fx.tickTimer||0)-dt;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;
        const blackSunRadius=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0));
        if(d2>=blackSunRadius*blackSunRadius)continue;
        const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
        const pull=(boss?72:430*(1+(player.aetherPullStrengthBonus||0)))*(1-d/blackSunRadius)*dt;
        e.x+=dx/d*pull;
        e.y+=dy/d*pull;
        if(d<=Math.max(32,player.r+18))fx.capturedEnemies.add(e.id??e);
        if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.75:.8),'BLACK SUN GRAVITY');
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0)&&fx.tickTimer<=0)applyDamage(blackHole,fx.damage*.95,'#fff0a6',false,'BLACK SUN GRAVITY');
      if(fx.tickTimer<=0)fx.tickTimer=.32;
      if(previousLife>0&&fx.life<=0){
        collapseWake(fx);
        const capturedCount=Math.min(20,fx.capturedEnemies.size),collapseMultiplier=Math.min(2.5,1+capturedCount*.075+Math.min(.60,capturedCount*(player.aetherCollapsePerCaptureBonus||0)));
        sfx('aether_black_sun_collapse');
        burst(fx.x,fx.y,'#fff7cf',64);
        burst(fx.x,fx.y,'#fff0a6',48);
        burst(fx.x,fx.y,'#08070a',34);
        burst(fx.x,fx.y,'#ffffff',28);
        skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:fx.radius,color:'#fff7cf',ultimate:true});
        skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:fx.radius,color:'#fff0a6'});
        for(const e of enemies){
          if(e.hp<=0||dist(e,fx)>fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))*1.08)continue;
          const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
          const bossMultiplier=boss?2*(1+(player.aetherBossCollapseBonus||0)):1;
          applyDamage(e,Math.min(player.damage*12,fx.collapseDamage*collapseMultiplier*bossMultiplier)*(fx.massPower||1),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*16,fx.collapseDamage*collapseMultiplier*2*(1+(player.aetherBossCollapseBonus||0)))*(fx.massPower||1),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');
        if((player.aetherAftershockRank||0)>0){
          const secondaryRatio=.35*Math.min(1,player.aetherAftershockRank);
          for(const e of enemies){
            if(e.hp<=0)continue;
            const d=dist(e,fx);
            if(d>fx.radius*1.25||d<fx.radius*.42)continue;
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,Math.min(player.damage*4,fx.collapseDamage*collapseMultiplier*secondaryRatio*(boss?1.5:1)),'#fff0a6',false,'AETHER BLACK SUN AFTERSHOCK');
          }
          skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.85,max:.85,radius:fx.radius*1.25,color:'#fff0a6'});
        }
        notify('BLACK SUN COLLAPSE · '+capturedCount+' ENEMIES CONSUMED · '+Math.round((collapseMultiplier-1)*100)+'% BONUS DAMAGE',2);
      }
    }
    if((fx.type==='aetherWell'||fx.type==='aetherUltWell')&&state==='playing'){
      const isUlt=fx.type==='aetherUltWell',isWeapon=!!fx.weaponEnhanced,r=fx.radius||112,r2=r*r;
      fx.tickTimer=(fx.tickTimer||0)-dt;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;
        if(d2>=r2)continue;
        const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',falloff=1-d/r,pull=(boss?(isUlt?92:isWeapon?68:60):(isUlt?420:isWeapon?360:280))*falloff*dt;
        e.x+=dx/d*pull;
        e.y+=dy/d*pull;
        if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.55:1),isUlt?'BLACK SUN GRAVITY':isWeapon?'EVENTIDE ARRAY GRAVITY':'AETHER GRAVITY');
      }
      const onObjective=isWeapon&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=r+blackHole.r;
      if(fx.tickTimer<=0){
        if(onObjective)applyAetherPulse(blackHole,fx.damage*.55,'EVENTIDE ARRAY GRAVITY');
        fx.tickTimer=.32;
      }
      if(previousLife>0&&fx.life<=0){
        collapseWake(fx);
        if(onObjective)applyDamage(blackHole,fx.collapseDamage,'#fff7cf',true,'EVENTIDE ARRAY COLLAPSE');
        if(!isUlt)sfx('well_collapse',(fx.x-player.x)/CORE_TARGET_RANGE);
        const trapped=enemies.filter(e=>e.hp>0&&dist(e,fx)<r*1.15).length,crowdMultiplier=isUlt?1+Math.min(6,Math.max(0,trapped-1))*.12:1;
        if(isUlt){
          burst(fx.x,fx.y,'#fff7cf',64);
          burst(fx.x,fx.y,'#fff0a6',48);
          burst(fx.x,fx.y,'#08070a',34);
          burst(fx.x,fx.y,'#ffffff',28);
          skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:r,color:'#fff7cf',ultimate:true});
          skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:r,color:'#fff0a6'});
        }
        for(const e of enemies){
          if(e.hp<=0)continue;
          const d=dist(e,fx);
          if(d<r*1.15){
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,fx.collapseDamage*crowdMultiplier*(boss?.65:1)*(1-d/(r*1.15)*.35),'#fff7cf',true,isUlt?'AETHER BLACK SUN COLLAPSE':'AETHER SINGULARITY COLLAPSE');
          }
        }
        if(!isUlt)skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.42,max:.42,radius:r,color:'#fff0a6',implosion:true,weaponEnhanced:isWeapon});
      }
    }
  }
  compactEffectsByLife(skillFx);
}


function updateSkillMissiles(dt){
  for(const m of skillMissiles){
    let target;
    if(m.lightFeather){
      target=trackAuralisTarget(m,dt,enemies,blackHole);
      if(!target)continue;
    }else{
      target=m.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:
      m.targetRef?.hp>0&&!(m.targetRef.delusion>0)?m.targetRef:m.targetId!=null?enemies.find(e=>e.hp>0&&!(e.delusion>0)&&e.id===m.targetId):null;
      if(!target&&!m.targetCore){
        let nearestDistance=Infinity;
        for(const e of enemies){
          if(e.hp<=0||e.delusion>0)continue;
          const d=dist(m,e);
          if(d<nearestDistance){nearestDistance=d;target=e;}
        }
        if(target){m.targetId=target.id??null;m.targetRef=target;}
      }
      if(!target&&blackHole&&!blackHole.inactive&&blackHole.hp>0)target=blackHole;
    }
    m.life-=dt;
    if(!target){
      m.x+=m.vx*dt;
      m.y+=m.vy*dt;
      continue;
    }
    const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy)||1,turn=Math.min(1,dt*6.5);
    const tx=dx/d*m.speed,ty=dy/d*m.speed;
    m.vx+=(tx-m.vx)*turn;
    m.vy+=(ty-m.vy)*turn;
    m.x+=m.vx*dt;
    m.y+=m.vy*dt;
    if(d<target.r+m.r+5){
      const crit=!m.voidWeaponSeed&&!m.lightFeather&&Math.random()<(m.critChance??0.25);
      const missileDamage=m.damage*(crit?Math.max(1.8,player.critDamage||1.8):1);
      weaponMissileHit(m,target);
      const tag=m.starfall?'STARFALL':m.lumoxFeather?'LUMOX FEATHER':m.elementalMissile?'ELEMENTAL NOVA':m.lightFeather?'DAWN FEATHER':m.voidWeaponSeed?'PREDATORY BLOOM':'HOMING';
      applyDamage(target,missileDamage,m.color||'#ffb84d',false,crit?tag+' CRIT':tag,false,m);
      burst(m.x,m.y,crit?'#fff0a8':(m.color||'#ffb84d'),crit?12:7);
      if(m.voidWeaponSeed&&m.voidWeaponSeedSplash){
        for(const nearby of enemies){
          if(nearby!==target&&nearby.hp>0&&dist(nearby,target)<=76){
            applyDamage(nearby,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');
            burst(nearby.x,nearby.y,'#aaffb2',5);
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&target!==blackHole&&dist(blackHole,target)<=76){
          applyDamage(blackHole,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');
        }
      }
      // Only a confirmed hit can spend a pierce and start another flight.
      if(m.lightFeather&&m.extraPierce>0){
        m.hitTargets??=[];
        m.hitTargets.push(target===blackHole?'core':(target.id??target));
        let next=null,nextDistance=220;
        for(const e of enemies){
          if(e.hp<=0||e.inactive||m.hitTargets.includes(e.id??e)||e===target)continue;
          const d=dist(e,m);
          if(d<nextDistance){nextDistance=d;next=e;}
        }
        if(next){
          m.targetRef=next;
          m.targetId=next.id??null;
          m.targetCore=false;
          m.x=target.x;
          m.y=target.y;
          m.life=Math.max(m.life,.1);
          m.extraPierce--;
          m.damage*=.5;
          continue;
        }
      }
      m.life=0;
    }
  }

  skillMissiles=skillMissiles.filter(m=>m.life>0&&m.x>-20&&m.x<W+20&&m.y>-20&&m.y<H+20);
}


let ultimateCinematic=null;
function castUltimate(){
  if(!trainingAction("ultimate"))return;
  if(state!=='playing'||!player||!core)return;
  if(!ultimateCinematic&&recastAbility(true))return;
  if(energy<100||blackSunActive()||player.sovereign>0){indicateUnavailable(hud.ultimateHud);return;}
  if(ultimateCinematic)return;
  movement.fire=null;
  ultimateCinematic={timer:1.7,duration:1.7};
  playCoreSound(core.id,'charge');
}
function endUltimateCinematic(){audio.stopCharge();ultimateCinematic=null;}
function resolveUltimateCast(){
  if(state!=='playing'||!player||!core)return;
  const minimum=100;
  if(energy<minimum){indicateUnavailable(hud.ultimateHud);return;}
  playCoreSound(core.id,'ultimate');
  const spent=energy;
  energy=Math.min(100,(player.afterglowCapacitor||0)*8);
  ascendedUltimate();
  const lv=ultLevel,energyPower=(.65+spent/100)*(1+lv*.18),center={x:player.x,y:player.y},ultRange=Math.min(520,Math.max(340,Math.min(W,H)*.55));
  const inUltRange=target=>!!target&&dist(center,target)<=ultRange+(target.r||0);
  drill?.record("ultimate");
  combatVisuals.cast(core.id,player,true,ultRange);
  if(core.id==='corvus')castNevermore();
  else if(core.id==='ember'){
    const dmg=(50+lv*18)*energyPower*(1+lv*.14);
    for(let i=0;i<enemies.length;i++){
      const e=enemies[i];
      if(e.hp<=0||!inUltRange(e))continue;
      applyDamage(e,dmg, '#ff9c65',true,'SOLAR');
      e.burn=Math.max(e.burn||0,3.1+lv*.35);
      e.burnDps=Math.max(e.burnDps||0,(12+lv*3)*(player.burnMult||1));
      e.burnFx=0;
      e.burnTick=0;
      e.burnPending=0;
    }
    if(blackHole&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,dmg,'#ff9c65',true,'FLARE');}
    notify(`SOLAR FLARE · ENEMIES IGNITED`);
  }else if(core.id==='frost'){
    player.frostStormTimer=8;
    player.frostStormTick=0;
    player.frostIcicleAngle=0;
    player.frostStormPower=energyPower;
    player.ultLevel=lv;
    player.inv=Math.max(player.inv,.45);
    burst(player.x,player.y,'#8cecff',42);
    burst(player.x,player.y,'#e8fdff',24);
    const tickDmg=snowstormPulseDamage();
    for(const e of enemies){
      if(e.hp>0&&!e.inactive&&(e.isMiniBoss||e.isBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss')){
        applyDamage(e,tickDmg,'#dffbff',true,'SNOWSTORM IMPACT');
      }
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0)applyDamage(blackHole,tickDmg,'#dffbff',true,'SNOWSTORM IMPACT');
    notify(`SNOWSTORM · FREEZE IN 8s`);
  }else if(core.id==='remielle'){
    // Snapshot the field before the five new zones exist. The signature boosts
    // stored Void Bursts only, and its fifth crystal is independent of the core cap.
    const flares=player.voidflares||0;
    const crystals=featherTraps.filter(f=>!f.hit&&f.life>0).length;
    const lightCrystalCount=Math.min(4,crystals);
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const afterimage=player.voidWeaponPassive==='last-light-first-dawn'
    ? 1+Math.min(5,crystals)*[.08,.10,.12,.14,.16][rank-1] : 1;
    const dmg=player.damage*(player.path==='Radiance'?1+.12*flares:1)*(.92+lv*.24)*energyPower*(1+lv*.08)*(1+lightCrystalCount*.12);
    const flareDps=player.damage*(player.path==='Radiance'&&player.ascension>=15?1+.1*lightCrystalCount:1)*(.22+lv*.04)*flares*energyPower*(1+lightCrystalCount*.12)*afterimage;
    player.voidflares=player.dawnAfterimage?1:0;
    burst(player.x,player.y,core.color,30);
    burst(player.x,player.y,'#fff0fa',16);
    ultFx.push({followCore:true,r:125+lv*12,life:.45,max:.45,color:core.color});
    const ultimateCrystalCount=5,candidates=[...enemies.filter(e=>e.hp>0&&inUltRange(e)),...(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole)?[blackHole]:[])].sort((a,b)=>dist(player,a)-dist(player,b));
    for(let i=0;i<ultimateCrystalCount;i++){
      const target=candidates.length?candidates[i%candidates.length]:null,angle=(Math.PI*2*i/ultimateCrystalCount)+rand(-.12,.12),spread=target?30:0,angleFallback=rand(0,Math.PI*2),fallbackX=Math.max(28,Math.min(W-28,player.x+Math.cos(angleFallback)*rand(90,230))),fallbackY=Math.max(28,Math.min(H-28,player.y+Math.sin(angleFallback)*rand(70,180))),shardX=target?Math.max(28,Math.min(W-28,target.x+Math.cos(angle)*spread)):fallbackX,shardY=target?Math.max(28,Math.min(H-28,target.y+Math.sin(angle)*spread)):fallbackY;
      featherTraps.push({
        x:player.x,
        y:player.y,
        originX:player.x,
        originY:player.y,
        destinationX:shardX,
        destinationY:shardY,
        launchElapsed:0,
        launchDuration:.38,
        age:0,
        life:8,
        damage:player.damage*.65,
        homing:false,
        targetId:null,
        targetCore:false,
        targetRef:null,
        hit:false,
        fromUltimate:true,
        finaleSet:flares>=4&&player.ascension>=20?player.finaleSet:0,
        crystalZone:true,
        zoneAge:0,
        zoneTick:.5,
        zoneRadius:58,
        targetedOnCast:!!target
      });
    }
    for(const e of enemies){
      if(e.hp<=0||!inUltRange(e))continue;
      applyDamage(e,dmg,core.color,true,'RADIANT FINALE');
      e.voidflareDotTimer=8;
      e.voidflareDotDps=flareDps;
      e.voidflareDotTick=0;
      e.lumineStacks=0;
      e.lumineTimer=0;
      burst(e.x,e.y,'#ffd8f0',8);
      skillFx.push({type:'lightLance',followCore:true,x:player.x,y:player.y,tx:e.x,ty:e.y,life:.18,max:.18,radius:e.r+8,color:core.color});
    }
    if(blackHole&&!blackHole.inactive&&inUltRange(blackHole)){
      applyDamage(blackHole,dmg*1.05,'#ffb5e2',true,'RADIANT FINALE');
      blackHole.voidflareDotTimer=8;
      blackHole.voidflareDotDps=flareDps;
      blackHole.voidflareDotTick=0;
      blackHole.voidflareDotTick=0;
    }
    notify(`RADIANT FINALE · VOID BURSTS ×${flares} · +50% LUMOX DAMAGE`,2);
  }else if(core.id==='nature'){
    const dmg=player.damage*(.72+lv*.16)*energyPower*(1+lv*.10);
    const bindBonus=1.65;
    burst(player.x,player.y,'#70e58a',44);
    burst(player.x,player.y,'#c8ffd1',22);
    ultFx.push({followCore:true,r:ultRange,life:.65,max:.65,color:'#70e58a'});
    for(const e of enemies){
      if(e.hp<=0||!inUltRange(e))continue;
      const bound=(e.rooted||0)>0||(e.vineBound||0)>0||(e.natureBind||0)>0;
      const dealt=dmg*(bound?bindBonus:1);
      applyDamage(e,dealt,'#70e58a',true,bound?'VERDANT OVERDRIVE · ROOTED':'VERDANT OVERDRIVE');
      e.natureOverdriveBind=Math.max(e.natureOverdriveBind||0,2);
      burst(e.x,e.y,'#70e58a',bound?13:8);
      skillFx.push({type:'natureHeal',x:e.x,y:e.y,life:.42,max:.42,radius:e.r+14,color:'#70e58a'});
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole))applyDamage(blackHole,dmg,'#70e58a',true,'VERDANT OVERDRIVE');
    if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}
    player.natureOverdrive=12+(player.natureOverdriveBonus||0);
    player.natureUltBuffTimer=12;
    player.natureUltDamageMult=1.30;
    player.natureUltRateMult=1.25;
    player.natureUltHealMult=1.75;
    player.damage*=player.natureUltDamageMult;
    player.fireRate*=player.natureUltRateMult;
    notify(`VERDANT OVERDRIVE · +30% ATK · +25% ATK SPEED · +75% HEALING · 12s`);
  }else if(core.id==='vengeance'){
    const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const rites=Math.min(3,player.vengeanceLastRites||0);
    const shieldRequested=player.maxHp*.65*(1+missing)*(1+.20*rites);
    const shieldGain=grantCombatShield(shieldRequested);
    const regen=player.vengeanceSanguineReservoir?4.8:4;
    player.vengeanceShieldCap=player.vengeanceShieldHp;
    player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,14);
    player.vengeanceUltTimer=14;
    player.vengeanceShieldRegenTimer=1;
    burst(player.x,player.y,'#ff304f',34);
    burst(player.x,player.y,'#ffb3c0',18);
    notify(`SANGUINE RAMPAGE · +${Math.round(shieldGain)} SHIELD · +${regen}% MAX HP SHIELD / SECOND · 14s`);
    updateUI();
  }else if(core.id==='flash'){
    player.flashFieldTimer=10;
    player.flashFieldTick=0;
    player.flashFieldPower=energyPower;
    player.inv=Math.max(player.inv,.35);
    burst(player.x,player.y,'#fff6a8',34);
    notify(`THUNDERFIELD · 10s`);
  }else if(core.id==='elemental'){
    castExclusive('Q');
    // Every cast deals the direct elemental burst. Mini-cores are limited by mastery rank.
    const summonCap=getElementalSummonCount(lv);
    const burstDamage=(48+lv*18)*energyPower*(1+lv*.15)*(player.elementalUltMult||1);
    let hitCount=0;
    for(const target of enemies){
      if(target.hp<=0||!inUltRange(target))continue;
      applyDamage(target,burstDamage,core.color,true,'PRISMATIC CATACLYSM');
      hitCount++;
      burst(target.x,target.y,pick(ELEMENTAL_CORE_ELEMENTS).color,8);
    }
    if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,burstDamage,core.color,true,'PRISMATIC CATACLYSM');hitCount++;}
    elementalSummons=activePrismSummons(elementalSummons,core.id,lv);
    const activeCount=elementalSummons.length;
    for(const summon of elementalSummons){summon.lifeTimer=12;summon.buffTimer=12;summon.attackTimer=Math.min(summon.attackTimer||0,.1);}
    const rankFiveDamageMult=lv>=5?1.5:1;
    // Shuffle the available core types for each Q, then exclude types already active.
    const activeCoreIds=new Set(elementalSummons.map(s=>s.coreId));
    const pool=cores.filter(c=>PRISM_SUMMON_IDS.includes(c.id)&&!activeCoreIds.has(c.id));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    const chosen=pool.slice(0,summonCap-activeCount);
    for(let i=0;i<chosen.length;i++){
      const summonCore=chosen[i],slot=activeCount+i,angle=slot*Math.PI*2/Math.max(1,summonCap);
      elementalSummons.push({
        coreId:summonCore.id,
        name:summonCore.name||summonCore.title||summonCore.id,
        color:summonCore.color||'#72f6ff',
        x:player.x+Math.cos(angle)*34,
        y:player.y+Math.sin(angle)*34,
        r:6,
        angle,
        attackTimer:.1,
        fireRateMult:1.65,
        buffTimer:12,
        lifeTimer:12,
        damageMult:rankFiveDamageMult,
        slot
      });
      burst(player.x+Math.cos(angle)*34,player.y+Math.sin(angle)*34,summonCore.color||'#72f6ff',12);
    }
    if(lv>=5)for(const summon of elementalSummons)summon.damageMult=Math.max(summon.damageMult||1,1.5);
    const summonMessage=chosen.length?('+'+chosen.length+' MINI-CORE'+(chosen.length===1?'':'S')):'MINI-CORES REFRESHED';
    notify('PRISMATIC CATACLYSM · '+hitCount+' HIT · '+summonMessage+' · '+elementalSummons.length+'/'+summonCap+' ACTIVE · 12s');
  }else if(core.id==='nova'){
    const duration=10+Math.min(1.2,player.aetherBlackSunDurationBonus||0);
    const radius=Math.min(Math.max(W,H)*.72,Math.max(360,Math.min(W,H)*.62))*(1+(player.aetherWellRadiusBonus||0));
    const rawCollapseDamage=player.damage*(2.8+lv*.55)*energyPower*(1+lv*.12)*(player.aetherCollapseMult||1);
    const collapseDamage=Math.min(player.damage*8,rawCollapseDamage);
    const massPower=1+.06*(player.mass||0);
    player.mass=0;
    // Detonate lingering Aether singularities and Eventide Array wells before Black Sun begins.
    // Black Sun interrupts unfinished volleys and queued Eventide effects.
    player.aetherBeamQueue=[];
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
    const lingeringWells=skillFx.filter(f=>f.type==='aetherWell'||f.type==='aetherUltWell'||(f.type==='aetherStasis'&&f.phase==='moving'));
    for(const well of lingeringWells){
      collapseWake(well);
      const wellRadius=well.radius||112,wellDamage=well.collapseDamage||player.damage*1.5;
      if(well.type!=='aetherWell'){
        burst(well.x,well.y,'#fff7cf',22);
        burst(well.x,well.y,'#050509',12);
      }
      skillFx.push({type:'aetherCollapse',x:well.x,y:well.y,life:.55,max:.55,radius:wellRadius,implosion:well.type==='aetherWell',color:'#fff0a6'});
      for(const enemy of enemies){
        if(enemy.hp<=0||dist(enemy,well)>wellRadius*1.12)continue;
        const boss=enemy.isMiniBoss||enemy.isFinalBoss||enemy.role==='boss'||enemy.role==='miniboss'||enemy.role==='warden';
        applyDamage(enemy,Math.min(player.damage*4,wellDamage)*(boss?1.5:1),'#fff7cf',true,'AETHER SINGULARITY DETONATION');
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,well)<=wellRadius+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*6,wellDamage*1.5),'#fff7cf',true,'AETHER SINGULARITY DETONATION');
    }
    skillFx=skillFx.filter(f=>!lingeringWells.includes(f)&&f.type!=='aetherRingPulse');
    skillFx.push({
      type:'aetherBlackSun',
      x:player.x,
      y:player.y,
      life:duration,
      max:duration,
      radius,
      color:'#fff0a6',
      damage:player.damage*(.17+lv*.035)*energyPower*(1+Math.min(.24,player.aetherBlackSunDamageBonus||0)),
      collapseDamage,massPower,
      tickTimer:.2,
      capturedEnemies:new Set(),
      isUltimate:true
    });
    sfx('aether_black_sun_start');
    burst(player.x,player.y,'#fff0a6',38);
    burst(player.x,player.y,'#050509',28);
    burst(player.x,player.y,'#fff7cf',16);
    notify('BLACK SUN · RECAST Q TO COLLAPSE',2);
  }else{
    const {headingX:ax,headingY:ay}=movement;
    const old={x:player.x,y:player.y};
    player.x=Math.max(16,Math.min(W-16,player.x+ax*(155+lv*28)));
    player.y=Math.max(16,Math.min(H-16,player.y+ay*(155+lv*28)));
    player.inv=Math.max(player.inv,.42);
    player.ultHaste=12+lv;
    const radius=Math.min(ultRange,115+lv*16+spent*.35),dmg=(42+lv*20)*energyPower*(1+lv*.18);
    burst(old.x,old.y,'#fff0a6',22);
    burst(player.x,player.y,'#fff7cf',36);
    ultFx.push({followCore:true,r:radius,life:.42,max:.42,color:'#fff0a6'});
    for(const e of enemies){
      if(e.hp>0&&dist(player,e)<radius){
        applyDamage(e,dmg,'#fff0a6',true,'AETHER');
        let dx=e.x-player.x,dy=e.y-player.y,l=Math.hypot(dx,dy)||1;
        e.x+=dx/l*18;
        e.y+=dy/l*18;
        burst(e.x,e.y,'#bd7aff',7)
      }
    }
    if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,dmg,'#fff0a6',true,'AETHER');
    notify(`PHASE NOVA · ${spent} ENERGY · OVERCLOCK ${player.ultHaste.toFixed(0)}s`);
  }
  if(core.id!=='elemental')castExclusive('Q');
  updateUI();
}


function enemyContactDamage(e){
  if(!e||!player||player.inv>0||(player.contactInv||0)>0)return;
  // Collision grants a shared 1.5s contact-only grace period for every core.
  player.contactInv=1.5;
  if(!e.isMiniBoss){
    e.contactSwing=.24;
    e.contactAngle=Math.atan2(player.y-e.y,player.x-e.x);
  }
  const roleMultipliers={chaser:1,runner:.78,shooter:.72,tank:1.38,hunter:1.08,artillery:.86,rammer:1.42,warden:1.58,miniboss:1.75};
  let multiplier=roleMultipliers[e.role]??.95;
  if(e.isMiniBoss)multiplier=1.85;
  if(e.role==='rammer'&&(e.chargeTime||0)>0)multiplier=2.05;
  const rawDamage=Math.max(8,Math.round((e.damage||18)*multiplier));
  // Reuse the shared damage pipeline so armor, Aegis Circuit, invulnerability,
  // and Frost/Auralis skill shields all mitigate or absorb the impact.
  damagePlayer(rawDamage*(e.sirenPower??1));
}

// Reservoir applies to damage rewards and Rampage, excluding the HP sacrifice
// from Crimson Surge and healing converted by Blood Conversion.
function grantCombatShield(amount){
  return grantVengeanceShield(amount*(player.vengeanceSanguineReservoir?1.2:1));
}

function tickCrimsonShields(dt){
  if(player.vengeanceUltTimer>0){
    const elapsed=Math.min(player.vengeanceUltTimer,dt);
    player.vengeanceUltTimer-=elapsed;
    player.vengeanceShieldRegenTimer=(player.vengeanceShieldRegenTimer??1)-elapsed;
    while(player.vengeanceShieldRegenTimer<=1e-8){
      player.vengeanceShieldRegenTimer+=1;
      grantCombatShield(player.maxHp*.04);
      player.vengeanceShieldCap=player.vengeanceShieldHp;
      burst(player.x+rand(-player.r,player.r),player.y+rand(-player.r,player.r),'#ff526b',3);
      updateUI();
    }
    if(!player.vengeanceUltTimer){notify('SANGUINE RAMPAGE ENDED');updateUI();}
  }
  // Expire after the final regeneration tick so it cannot leave a permanent shield.
  if(player.vengeanceShieldDuration>0){
    player.vengeanceShieldDuration=Math.max(0,player.vengeanceShieldDuration-dt);
    if(!player.vengeanceShieldDuration){
      player.vengeanceShieldHp=0;
      player.vengeanceShieldCap=0;
      notify('BLOOD SHIELD EXPIRED');
      updateUI();
    }
  }
}

function grantVengeanceShield(amount,pool='vengeanceShieldHp'){
  if(!player||core?.id!=='vengeance')return 0;
  const cap=Math.max(0,player.maxHp*1.5),current=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0),granted=Math.min(Math.max(0,Number(amount)||0),Math.max(0,cap-current));
  player[pool]=Math.max(0,player[pool]||0)+granted;
  return granted;
}

function clampVengeanceShields(){
  if(!player||core?.id!=='vengeance')return;
  const cap=Math.max(0,player.maxHp*1.5),total=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0);
  if(total>cap){
    let excess=total-cap;
    const blood=Math.min(excess,Math.max(0,player.vengeanceHealingShield||0));
    player.vengeanceHealingShield=Math.max(0,(player.vengeanceHealingShield||0)-blood);
    excess-=blood;
    if(excess>0)player.vengeanceShieldHp=Math.max(0,(player.vengeanceShieldHp||0)-excess);
  }
  player.vengeanceShieldCap=Math.max(0,player.vengeanceShieldHp||0);
}

function companionHealingMultiplier(){
  const companion=activeCompanion();
  return companion?.id==='solace'?companion.passive.incomingHealingMultiplier:1;
}

// Direct heals and repairs still cannot reach Corvus. Gentle Light can
// amplify her own recovery without granting access to outside healing.
function restoreHull(amount){
  if(!player||core?.id==='corvus'||!Number.isFinite(Number(amount)))return 0;
  return applyHullRecovery(Math.max(0,Number(amount))*companionHealingMultiplier());
}

function applyHullRecovery(value,quiet=false){
  if(player.vengeanceBloodConversion&&core?.id==='vengeance'){
    const granted=grantVengeanceShield(value,'vengeanceHealingShield');
    if(granted>0){
      recordCombatMetric('healingReceived',granted);
      floatDamage(player.x,player.y-player.r-12,granted,'#ff7189',false,'BLOOD SHIELD');
      burst(player.x,player.y,'#ff304f',3);
    }
    updateUI();
    return granted;
  }
  const before=player.hp,after=before+value;
  player.hp=Math.min(player.maxHp,after);
  const restored=player.hp-before;
  if(after>player.maxHp)excessHealing(after-player.maxHp);
  if(restored>0&&!quiet){
    for(let i=0;i<Math.min(7,Math.max(3,Math.ceil(restored/4)));i++){
      const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.25;
      pushParticle({x:player.x+Math.cos(a)*rand(5,player.r+5),y:player.y+Math.sin(a)*rand(5,player.r+5),vx:Math.cos(a)*rand(8,32),vy:-rand(24,58),life:rand(.65,1.05),max:1.05,color:'#72ff9b',size:3,glyph:'+'});
    }
    burst(player.x,player.y,'#72ff9b',Math.min(12,Math.max(4,Math.ceil(restored/3))));
  }
  recordCombatMetric('healingReceived',restored);
  if(!quiet)updateUI();
  return restored;
}

function aetherRendAttackMultiplier(target){return 1-Math.min(10,Math.max(0,Number(target?.aetherRendStacks)||0))*.05;}

function hasAetherBlackHoleField(){
  return !!((skillFx||[]).some(fx=>['aetherWell','aetherUltWell','aetherStasis','aetherBlackSun'].includes(fx.type)&&fx.life>0));
}

function hasAetherEventideSingularity(){
  return !!((skillFx||[]).some(fx=>(fx.type==='aetherWell'&&fx.weaponEnhanced||fx.type==='aetherCollapse'&&fx.weaponEnhanced)&&fx.life>0));
}

function damagePlayer(d,enemyHit=true,sourceId){
  if(drill||(survival&&state!=='playing'))return;
  if(blackSunActive())return;
  if(player.inv>0)return;
  const incomingDamage=relicProtection(Math.max(0,Number(d)||0));
  if(incomingDamage<=0)return;
  if(core.id==='corvus'&&enemyHit&&player.veilWindow>0){perfectCounter(sourceId);return;}
  const healthBefore=player.hp;
  beginCompanionIncomingDamage(incomingDamage);
  if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    d=incomingDamage*(1-[.15,.20,.25,.30,.35][rank-1]);
  }else if(core?.id==='vengeance'){
    const missingHpRatio=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const vengeanceReduction=Math.min(.75,missingHpRatio*(.75+.05*Math.min(3,player.vengeanceLastRites||0)));
    d=incomingDamage*(1-vengeanceReduction);
  }else d=incomingDamage;
  if(player.voidWeaponPassive==='general-event-horizon-shell'&&player.hp<player.maxHp*.5)d*=.85;
  if(core.id==='nature'&&player.ascension>=20&&player.natureUltBuffTimer>0)d*=.8;
  const companionMultiplier=companionDamageTakenMultiplier();
  recordCombatMetric('companionDamagePrevented',Math.max(0,d*(1-companionMultiplier)));
  d*=companionMultiplier;
  if(player.keystone>0){
    const blocked=Math.min(d,player.keystone);
    player.keystone-=blocked;
    d-=blocked;
    recordCombatMetric('damageReceived',blocked);
    if(player.keystone<=0)areaStrike(player,148,1.8*weaponPower(),'KEYSTONE','#96fbff');
  }
  const hasSkillShield=(core?.id==='frost'||core?.id==='remielle')&&(player.skillShield||0)>0&&(player.skillShieldHp||0)>0;
  if(hasSkillShield){
    const frostShieldHit=core?.id==='frost';
    const absorbed=Math.min(Math.max(0,d),player.skillShieldHp);
    recordCombatMetric('damageReceived',absorbed);
    if(frostShieldHit){
      const attacker=enemies.filter(e=>e.hp>0&&dist(player,e)<player.r+42+e.r).sort((a,b)=>dist(player,a)-dist(player,b))[0];
      if(attacker){
        attacker.frostStacks=0;
        attacker.frozen=Math.max(attacker.frozen||0,2.2);
        attacker.slow=Math.max(attacker.slow||0,2.2);
        attacker.iced=true;
        burst(attacker.x,attacker.y,'#e8fdff',16);
        notify('CRYO SHIELD COUNTER · ATTACKER FROZEN');
      }
    }
    player.skillShieldHp=Math.max(0,player.skillShieldHp-absorbed);
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#8cecff',false,'SHIELD');
    burst(player.x,player.y,'#8cecff',5);
    if(player.skillShieldHp<=0){player.skillShield=0;notify('CRYO SHIELD BROKEN');burst(player.x,player.y,'#e1ffff',16)}
  }
  if(d>0)d=Math.max(.5,d*(1-Math.min(.7,((player.armor||0)+companionDefenseBonus())/100))*(1-Math.min(.24,(player.aegisCircuit||0)*.08))*(core?.id==='nature'&&player.natureEvergreenCovenant?1-Math.min(.20,natureDrones.filter(drone=>drone.hp>0).length*.04):1));
  if(d>0)d=absorbCompanionShields(d);
  if(d>0&&core.id==='corvus'){
    if(player.path==='Raven Matriarch')d*=1-.02*player.crows;
    if(player.skillActive>0)d*=.6;
    if(enemyHit)rememberWound(Math.min(player.hp,d));
  }
  if(core?.id==='vengeance'&&(player.vengeanceHealingShield||0)>0&&d>0){
    const absorbed=Math.min(d,player.vengeanceHealingShield);
    recordCombatMetric('damageReceived',absorbed);
    player.vengeanceHealingShield-=absorbed;
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#ff7189',false,'BLOOD CONVERSION');
    burst(player.x,player.y,'#ff304f',4);
  }
  if(core?.id==='vengeance'&&(player.vengeanceShieldHp||0)>0&&d>0){
    const absorbed=Math.min(d,player.vengeanceShieldHp);
    recordCombatMetric('damageReceived',absorbed);
    player.vengeanceShieldHp-=absorbed;
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#ff526b',false,'BLOOD SHIELD');
    burst(player.x,player.y,'#ff304f',4);
  }
  if(d>0){
    if(core?.id==='frost'&&(player.frostEmergencyShield||0)>0&&(player.frostEmergencyTimer||0)>0){
      const wardAbsorb=Math.min(d,player.frostEmergencyShield);
      player.frostEmergencyShield-=wardAbsorb;
      d-=wardAbsorb;
      recordCombatMetric('damageReceived',wardAbsorb);
      floatDamage(player.x,player.y-10,wardAbsorb,'#baf6ff',false,'WARD');
    }
    if(d>0){
      recordCombatMetric('damageReceived',d);
      player.hp-=d;
      floatDamage(player.x,player.y,d,'#ff709d',false,'-');
      player.inv=.65;
      if(d>0&&player.emberLastSpark&&player.hp>0&&player.hp<=player.maxHp*.35&&player.skillCooldown>0&&!(relicState().lastSparkCd>0)){
        player.skillCooldown=0;
        relicState().lastSparkCd=30;
        burst(player.x,player.y,'#ff9c65',16);
        notify('LAST SPARK · RING OF FIRE READY');
      }
      const rescue=core.id==='corvus'?0:secondWindHeal(player);
      if(rescue){restoreHull(rescue);burst(player.x,player.y,'#83ffc5',12);}
    }
    if(core?.id==='frost'&&player.hp>0&&player.hp<=player.maxHp*.5&&(player.frostEmergencyCooldown||0)<=0&&(player.frostEmergencyTimer||0)<=0){
      player.frostEmergencyShield=Math.round(player.maxHp*.30);
      player.frostEmergencyTimer=8;
      player.frostEmergencyCooldown=14;
      if(player.glacialBastion)freezeWard();
      skillFx.push({type:'frostEmergencyWard',x:player.x,y:player.y,life:8,max:8,radius:player.r+24});
      burst(player.x,player.y,'#e8fdff',22);
      notify('EMERGENCY WARD · 30% MAX HP · 8s');
    }
  }
  if(player.hp>0){
    if(hasSkillShield&&player.skillShieldHp<=0)sfx('ward_break');
    else sfx(d>0?'damage':'shield');
    // One warning on crossing the threshold, after any automatic rescue.
    if(healthBefore>player.maxHp*.25&&player.hp<=player.maxHp*.25)sfx('hull_low');
  }
  burst(player.x,player.y,core?.id==='frost'&&(player.skillShield||0)>0?'#8cecff':core?.id==='remielle'&&(player.skillShield||0)>0?core.color:'#ff6c9d',12);
  updateUI();
  if(player.hp<=0){
    player.hp=0;
    if(survival){finishSurvival();return;}
    saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);
    persist();
    state='dead';
    sfx('defeat');
    showModal('SIGNAL LOST',`YOU REACHED ROOM ${room}`,'',[{glyph:'↻',title:'NEW RUN',desc:'Choose a core and start over.',action:()=>{run++;start()}}]);
  }
  updateUI()
}


function killEnemy(e){
  if(!drill&&e.role){
    if(e.huntMark)trackSignalKill(e);
    if(enemies.some(other=>other.role==='parasite'))claimHusk(e,enemies);
    if(e.stolen)xpDrops.push({x:e.x,y:e.y,vx:0,vy:0,r:6,value:e.stolen,life:12,pulse:0});
    if(e.reanimated){burst(e.x,e.y,'#ccff69',9);return;}
    if(!e.isMiniBoss&&!e.guardianMinion&&core.id!=='corvus'&&Math.random()<.055){
      xpDrops.push({x:e.x,y:e.y,vx:0,vy:0,r:9,medkit:true,value:0,life:9,pulse:0});
    }
  }
  if(survival){
    if(state==='dead')return;
    creditKill(survival,roomTime,e);
    if(e.isMiniBoss)saveAt=0;
  }
  if(drill){
    drill.record('attack');
    burst(e.x,e.y,e.color,12);
    sfx('kill',(e.x-player.x)/CORE_TARGET_RANGE);
    return;
  }
  if(core?.id==='remielle'&&featherTraps.filter(f=>f.fromKillCrystal&&!f.hit&&f.life>0).length<5){
    featherTraps.push({x:e.x,y:e.y,age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true});
    burst(e.x,e.y,'#ffd8f0',5);
    sfx('crystal_spawn',(e.x-player.x)/CORE_TARGET_RANGE);
  }
  sfx('kill',(e.x-player.x)/CORE_TARGET_RANGE);
  addEnergy(survival?killEnergy(player):3+(player.energyOnKill||0));
  if(core.id==='corvus'&&player.carrionCall){
    const state=relicState();
    state.carrion=((state.carrion||0)+1)%5;
    if(!state.carrion)gainCrow();
  }
  addShards(Math.floor(rand(3,7)+(player.shardBonus||0)));
  if(e.isMiniBoss){
    runBanter.bossDefeated(player);
    const bonusShards=55+room*2;
    addShards(bonusShards);
    gainXP(70+room*7);
    notify(`${survival?e.type:'MINIBOSS'} DEFEATED · +${bonusShards} VOID SHARDS · BONUS XP`);
    supernovaBurst(e.x,e.y,e.r||22,e.color||'#fff',true);
  }
  if(core.id!=='corvus'&&player.lifeSiphon&&!(player.siphonCd>0)&&
  (player.hp<player.maxHp||player.vengeanceBloodConversion)){
    restoreHull(player.lifeSiphon);
    player.siphonCd=.5;
  }
  onRelicKill(e);
  if(e.burn>0&&player.emberAppetite)restoreHull(2);
  if(e.burn>0&&player.emberBackdraft){
    if(!(relicState().backdraftCd>0)){
      player.skillCooldown=Math.max(0,player.skillCooldown-.6);
      relicState().backdraftCd=.65;
    }
    const next=nearestRelicTarget(e,112);
    if(next){igniteFromRelic(next);dashEffect('ember',next,27,false,e);}
  }
  if(e.bleedDuration>0&&player.crimsonRedTide){
    grantVengeanceShield(3);
    const next=nearestRelicTarget(e,122);
    if(next){applyBladeBleed(next,1);dashEffect('vengeance',next,26,false,e);}
  }
  if(e.frozen>0&&player.frostColdSnap){
    dashEffect('frost',e,90);
    for(const other of enemies)if(other.hp>0&&other!==e&&dist(e,other)<=90){
      if(other.slow>0)other.frozen=Math.max(other.frozen||0,.8);
      other.slow=Math.max(other.slow||0,1.5);
      other.iced=true;
    }
  }
  if(core?.id==='ember'&&e.burn>0&&player.phoenixHeal)restoreHull(player.phoenixHeal);
  if(core?.id==='ember'&&e.burn>0&&player.burnSplash){
    for(const other of enemies){
      if(other!==e&&other.hp>0&&dist(e,other)<78){
        applyDamage(other,player.damage*.45,'#ff9c65',false,'ASHFALL');
        other.burn=Math.max(other.burn||0,1.8);
        other.burnDps=Math.max(other.burnDps||0,6*(player.burnMult||1));
        other.burnFx=0;
        other.burnTick=0;
        other.burnPending=0;
      }
    }
  }
  kills++;
  if(blackHole&&!blackHole.inactive){blackHole.kills=(blackHole.kills||0)+1;}
  if(['horde','ambush','challenge'].includes(roomType)&&!e.isMiniBoss){
    roomObjective.kills=(roomObjective.kills||0)+1;
    roomKills=roomObjective.kills;
    if(roomType==='challenge'&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();}
  }
  const rawValue=Math.round(9+room*1.4+level*.8);
  const remaining=Math.max(0,stageXpCap-stageXpEarned);
  const taper=Math.pow(Math.max(0,1-stageXpEarned/Math.max(1,stageXpCap)),0.65);
  const value=survival?survivalXP(level,e.isElite):Math.min(remaining,Math.max(0,Math.round(rawValue*taper)));
  if(value>0){
    stageXpEarned+=value;
    xpDrops.push({x:e.x,y:e.y,vx:rand(-28,28),vy:rand(-35,5),r:4,value,life:12,pulse:rand(0,6)})
  }
  if(e.isFinalBoss||e.isBoss||e.role==='boss')supernovaBurst(e.x,e.y,e.r||30,e.color||'#bd92ff',true);else if(e.isMiniBoss||e.role==='miniboss')supernovaBurst(e.x,e.y,e.r||22,e.color||'#aabaff',false);else burst(e.x,e.y,e.color||'#9cb5ff',7)
}


let developerMode=false;
let saveData = loadProfile();
persist();

const DEV_MODE_PASSWORD_SHA256='4a1c5ba9bab4ffbd545fc0e59e31ffa673a1c7dd06e6bccccc432245d922ba14';
const CORE_UNLOCK_REQUIREMENTS={remielle:{worldIndex:2,label:'WORLD 3'},nature:{worldIndex:0,label:'WORLD 1'},elemental:{worldIndex:1,label:'WORLD 2'},vengeance:{worldIndex:2,label:'WORLD 3'},corvus:{worldIndex:3,label:'WORLD 4'},nova:{worldIndex:4,label:'WORLD 5'}};
let currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0)),settingsReturn='paused',pausedPageNodes=null,pausedOverlayVisible=false,pausedModalClassName='';

// The regular saves remain the source of truth on disk. Keep both copies
// in memory so a dev run can still pause, resume and use the normal menus.
function enableDeveloperMode(){
  if(developerMode)return;
  const profile=normalizeVoidWeaponSave(structuredClone(saveData));
  profile.unlockedWorlds=worlds.length;
  profile.hardModeUnlocked=true;
  profile.companionSystemUnlocked=true;
  for(const {id} of companions)profile.companionInventory[id]=MAX_COMPANION_COPIES;
  for(const {id} of voidWeapons){
    const rank=profile.voidWeaponRefinements[id]||1;
    profile.voidWeaponRefinements[id]=rank;
    profile.voidWeaponInventory[id]=Math.max(profile.voidWeaponInventory[id]||0,1+MAX_VOID_WEAPON_REFINEMENT-rank);
  }
  profile.storyProgress.seenScenes=allStoryScenes.map(scene=>scene.id);
  profile.storyProgress.recoveredFiles=corporateMemos.map(memo=>memo.id);
  survivalData=structuredClone(survivalData);
  saveData=profile;
  developerMode=true;
}


// COMPANION COMBAT RUNTIME. Concatenated by scripts/build.js.
function resetCompanionCombatRuntime(){
  companionCombatState=createCompanionCombatState();
  if(player){
    player.companionShieldHp=0;
    player.companionBarrierHp=0;
    player.companionBarrierTimer=0;
    player.companionSanctuaryHealRemaining=0;
  }
}
function activeCompanion(){
  if(drill||!player||!saveData?.companionSystemUnlocked)return null;
  return getCompanion(saveData.equippedCompanionId);
}
function companionDefenseBonus(){
  const c=activeCompanion();
  return c?.id==='bastion'?Math.max(8,(Number(player?.armor)||0)*c.passive.defBonusRatio):0;
}
function companionDamageTakenMultiplier(){
  const c=activeCompanion();
  if(c?.id!=='solace'||core?.id==='corvus')return 1;
  if(player.hp/Math.max(1,player.maxHp)<c.signature.triggerHpRatio&&(companionCombatState.signatureCooldown||0)<=0){
    companionCombatState.signatureCooldown=c.signature.cooldown;
    companionCombatState.signatureTimer=c.signature.duration;
    player.companionSanctuaryHealRemaining=player.maxHp*c.signature.healingMaxHpRatio;
    companionCombatState.signatureHealTick=0;
    burst(player.x,player.y,c.color,18);
    skillFx.push({type:'companionSanctuary',x:player.x,y:player.y,life:c.signature.duration,max:c.signature.duration,radius:player.r+36,color:c.color});
    sfx('companion_sanctuary');
    notify('SANCTUARY ACTIVATED');
  }
  return 1;
}
function beginCompanionIncomingDamage(raw){
  const c=activeCompanion();
  if(c?.id!=='bastion'||(player.companionBarrierHp||0)>0||(companionCombatState.signatureCooldown||0)>0||raw<player.maxHp*c.signature.triggerDamageMaxHpRatio)return;
  player.companionBarrierHp=player.maxHp*c.signature.barrierMaxHpRatio;
  recordCombatMetric('companionBarrierGranted',player.companionBarrierHp);
  player.companionBarrierTimer=c.signature.duration;
  companionCombatState.signatureCooldown=c.signature.cooldown;
  burst(player.x,player.y,c.color,18);
  sfx('companion_bastion_barrier');
  notify('BULWARK BARRIER');
}
function absorbCompanionShields(d){
  let left=Math.max(0,Number(d)||0);
  for(const [key,label,color] of [['companionBarrierHp','BULWARK','#f0ad58'],['companionShieldHp','SOLACE SHIELD','#ffd978']]){
    const pool=Math.max(0,Number(player?.[key])||0);
    if(left<=0||pool<=0)continue;
    const used=Math.min(pool,left);
    player[key]=Math.max(0,pool-used);
    left=Math.max(0,left-used);
    recordCombatMetric('damageReceived',used);
    recordCombatMetric('companionShieldAbsorbed',used);
    floatDamage(player.x,player.y-8,used,color,false,label);
    burst(player.x,player.y,color,3);
    if(key==='companionBarrierHp'){
      skillFx.push({type:'companionBarrierHit',x:player.x,y:player.y,life:.32,max:.32,radius:player.r+32});
      if(player[key]<=0)player.companionBarrierTimer=0;
    }
  }
  updateUI();
  return left;
}
function companionInRange(target,range){
  return !!target&&target.hp>0&&!target.inactive&&Number.isFinite(target.x)&&Number.isFinite(target.y)&&dist(player,target)<=range+(target.r||0);
}
function getCompanionTarget(c){
  const list=enemies.filter(e=>companionInRange(e,c.stats.targetingRange));
  if(blackHole&&!blackHole.inactive&&companionInRange(blackHole,c.stats.targetingRange))list.push(blackHole);
  return list.sort((a,b)=>c.id==='ruin'?(a.hp/Math.max(1,a.maxHp||a.hp))-(b.hp/Math.max(1,b.maxHp||b.hp)||0)||dist(player,a)-dist(player,b):dist(player,a)-dist(player,b))[0]||null;
}
function companionWorldPosition(now=performance.now()*.001){
  const c=activeCompanion();
  if(!player||!c)return{x:player?.x||0,y:player?.y||0};
  const follow=c.stats.followDistance||48;
  return{x:player.x+Math.cos(now*.8+Math.PI*.72)*follow,y:player.y+Math.sin(now*.8+Math.PI*.72)*follow*.72};
}
function fireRuinVolley(c,target){
  sfx('companion_ruin_fire');
  const origin=companionWorldPosition();
  for(let i=0;i<(c.basicAttack.projectileCount||2);i++){
    const spread=(i-(Math.max(1,c.basicAttack.projectileCount||2)-1)/2)*.18,angle=Math.atan2(target.y-origin.y,target.x-origin.x)+spread;
    companionCombatState.projectiles.push({x:origin.x+Math.cos(angle)*12,y:origin.y+Math.sin(angle)*12,target,life:3.5,speed:330,damage:c.stats.attack+player.damage*.32,color:c.color,r:4,angle});
  }
  skillFx.push({type:'companionRuinVolley',x:origin.x,y:origin.y,life:.22,max:.22,radius:22,color:c.color});
}
function hitRuin(c,p,t){
  skillFx.push({type:'companionRupture',x:t.x,y:t.y,life:.28,max:.28,radius:t.r+12});
  sfx('companion_ruin_hit');
  const now=performance.now(),eligible=isCompanionExecuteTarget(t,blackHole);
  if(eligible&&(companionCombatState.signatureCooldown||0)<=0){
    companionCombatState.signatureCooldown=c.signature.cooldown;
    skillFx.push({type:'companionJudgment',x:t.x,y:t.y,life:.55,max:.55,radius:t.r+30});
    const marked=(t.companionDeathMarkUntil||0)>now,chance=marked?c.signature.markedExecutionChance:c.signature.baseExecutionChance;
    if(Math.random()<chance){
      applyDamage(t,Math.max(1,t.hp),'#e0d2ff',false,'COMPANION FINAL JUDGMENT');
      recordCombatMetric('companionExecutions',1);
      t.hp=0;
      burst(t.x,t.y,'#e0d2ff',14);
      sfx('companion_execute');
      notify('FINAL JUDGMENT');
      return;
    }
    applyDamage(t,getCompanionExecutionDamage(t),'#c2a5ff',false,'COMPANION FINAL JUDGMENT');
  }
  applyDamage(t,p.damage,c.color,false,'COMPANION RUPTURE');
  if(t.hp>0)t.companionDeathMarkUntil=now+c.passive.duration*1000;
  burst(t.x,t.y,c.color,4);
}
function updateRuinProjectiles(dt,c){
  for(const p of companionCombatState.projectiles){
    p.life-=dt;
    const t=p.target;
    if(p.life<=0||!t||t.hp<=0||t.inactive){p.life=0;continue;}
    const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,p.speed*dt);
    p.x+=dx/d*step;
    p.y+=dy/d*step;
    if(d<=(t.r||0)+p.r+step){hitRuin(c,p,t);p.life=0;}
  }
  companionCombatState.projectiles=companionCombatState.projectiles.filter(p=>p.life>0);
}

function echoSonicPulse(c){
  const origin=companionWorldPosition(),radius=c.basicAttack.radius||145,now=performance.now(),targets=[];
  for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
  for(const t of targets){
    applyDamage(t,(c.basicAttack.damage||5)+(player.damage||0)*.10,c.color,false,'COMPANION ECHO · SONIC PULSE');
    t.echoMarkUntil=now+(c.basicAttack.markDuration||4)*1000;
    burst(t.x,t.y,c.color,4);
  }
  sfx('companion_echo_pulse');
  skillFx.push({type:'companionEchoPulse',x:origin.x,y:origin.y,life:.48,max:.48,radius,color:c.color});
}
function triggerEchoHarmonicBurst(c){
  const origin=companionWorldPosition(),radius=c.passive.burstRadius||145,damage=(player.damage||0)*(c.passive.burstDamageRatio||2),targets=[];
  for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
  for(const t of targets){applyDamage(t,damage,c.color,false,'COMPANION ECHO · HARMONIC BURST');burst(t.x,t.y,c.color,7);}
  companionCombatState.signatureTimer=c.signature.duration||4;
  sfx('companion_echo_burst');
  skillFx.push({type:'companionEchoBurst',x:origin.x,y:origin.y,life:1.05,max:1.05,radius,color:c.color});
  burst(origin.x,origin.y,'#ffffff',28);
  burst(origin.x,origin.y,c.color,22);
  notify('HARMONIC BURST');
}

function bastionShockwave(c){
  sfx('companion_bastion_wave');
  let hits=0;
  for(const t of enemies){
    if(t.hp<=0||dist(player,t)>c.basicAttack.radius+(t.r||0))continue;
    applyDamage(t,c.basicAttack.damage+player.damage*.08,c.color,false,'COMPANION SEISMIC STRIKE');
    t.stunned=Math.max(t.stunned||0,1);
    if(!(t.isBoss||t.isMiniBoss||t.isFinalBoss||t.role==='boss'||t.role==='miniboss')){
      const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1,push=c.basicAttack.knockbackStrength*.18;
      t.x=Math.max(t.r||8,Math.min(W-(t.r||8),t.x+dx/d*push));
      t.y=Math.max(t.r||8,Math.min(H-(t.r||8),t.y+dy/d*push));
    }
    hits++;
  }
  skillFx.push({type:'companionBastionWave',x:player.x,y:player.y,life:.42,max:.42,radius:c.basicAttack.radius,color:c.color});
  burst(player.x,player.y,c.color,Math.min(12,4+hits*2));
}
function updateCompanionCombat(dt){
  if(drill||!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;
  const c=activeCompanion();
  if(companionCombatState.companionId==='siren'&&c?.id!=='siren'){
    // Survival can resume with a different companion equipped.
    for(const e of enemies)tickSirenTarget(e,Infinity,getCompanion('siren'));
    if(blackHole)tickSirenTarget(blackHole,Infinity,getCompanion('siren'));
  }
  if(!c){if(companionCombatState.companionId)resetCompanionCombatRuntime();return;}
  if(companionCombatState.companionId!==c.id){
    companionCombatState=createCompanionCombatState();
    companionCombatState.companionId=c.id;
    companionCombatState.attackTimer=c.id==='solace'?0:(c.stats.attackInterval||1.5);
  }
  companionCombatState.signatureCooldown=Math.max(0,(companionCombatState.signatureCooldown||0)-dt);
  companionCombatState.signatureTimer=Math.max(0,(companionCombatState.signatureTimer||0)-dt);
  player.companionBarrierTimer=Math.max(0,(player.companionBarrierTimer||0)-dt);
  if(player.companionBarrierTimer<=0)player.companionBarrierHp=0;
  if(c.id==='solace'){
    // Gentle Light is passive. No Radiant Pulse, energy or Sanctuary ticks.
    if(core?.id==='corvus')return;
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){
      companionCombatState.attackTimer=c.stats.attackInterval;
      const heal=player.maxHp*c.basicAttack.healingMaxHpRatio+c.stats.attack*c.basicAttack.healingAttackRatio,restored=restoreHull(heal);
      recordCombatMetric('companionHealing',restored);
      if(restored>0){
        sfx('companion_solace_heal');
        floatDamage(player.x,player.y-player.r-12,restored,c.color,false,core?.id==='vengeance'&&player.vengeanceBloodConversion?'BLOOD SHIELD':'HEAL');
        burst(player.x,player.y,c.color,8);
        skillFx.push({type:'companionSolaceHeal',x:player.x,y:player.y,life:.55,max:.55,radius:player.r+30,color:c.color});
      }
      energy=Math.min(100,energy+1);
      updateUI();
    }
    if(companionCombatState.signatureTimer>0&&(player.companionSanctuaryHealRemaining||0)>0){
      companionCombatState.signatureHealTick=(companionCombatState.signatureHealTick||0)-dt;
      if(companionCombatState.signatureHealTick<=0){
        companionCombatState.signatureHealTick=.5;
        const amount=Math.min(player.companionSanctuaryHealRemaining,player.maxHp*c.signature.healingMaxHpRatio*.5/c.signature.duration);
        player.companionSanctuaryHealRemaining-=amount;
        const restored=restoreHull(amount);
        recordCombatMetric('companionHealing',restored);
        updateUI();
      }
    }else if(companionCombatState.signatureTimer<=0)player.companionSanctuaryHealRemaining=0;
  }else if(c.id==='siren'){
    updateSiren(dt,c);
  }else if(c.id==='ruin'){
    updateRuinProjectiles(dt,c);
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){
      companionCombatState.attackTimer=c.stats.attackInterval;
      const target=getCompanionTarget(c);
      if(target)fireRuinVolley(c,target);
    }
  }
  else if(c.id==='bastion'){
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;bastionShockwave(c);}
  }
  else if(c.id==='echo'){
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;echoSonicPulse(c);}
  }
}
function drawCompanionCombat(ctx){
  if(!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;
  const c=activeCompanion();
  if(!c)return;
  const clock=performance.now(),position=companionWorldPosition(clock*.001),x=position.x,y=position.y;
  const now=reducedMotion.matches?0:combatVisuals.time,pulse=.5+.5*Math.sin(now*4);
  drawCompanionAura(ctx,combatVisuals,c.id,x,y,player,companionCombatState,skillFx);
  ctx.save();
  ctx.translate(x,y);
  const scale=c.id==='solace' ? 1 : coreMedia.equipment ? .63 : .5;
  ctx.scale(scale,scale);
  ctx.translate(-x,-y);
  // Keep the inventory silhouette visible in orbit. The procedural bodies
  // below are also used when the icon sheet fails to load.
  const size=c.id==='solace'?26:c.id==='siren'?44:38;
  const breath=reducedMotion.matches?1:1+.07*pulse;
  if(c.id==='siren'&&!coreMedia.equipment&&!coreMedia.icons){
    drawSirenFallback(ctx,x,y);
  }else if(coreMedia.equipment||coreMedia.icons){
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    drawIcon(ctx,c.id,x,y,size*breath);
    ctx.restore();
  }else if(c.id==='ruin'){
    // Ruin: a predatory shadow relic, with a jagged crown, orbiting blades, and a glaring core.
    ctx.globalAlpha=.22+pulse*.18;
    ctx.fillStyle='#7e43ff';
    ctx.shadowColor='#b68aff';
    ctx.shadowBlur=30;
    ctx.beginPath();
    ctx.arc(x,y,17+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-now*.8);
    ctx.strokeStyle='#d9c6ff';
    ctx.lineWidth=1.5;
    ctx.globalAlpha=.9;
    ctx.beginPath();
    ctx.arc(0,0,15,Math.PI*.12,Math.PI*1.02);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,0,15,Math.PI*1.18,Math.PI*1.9);
    ctx.stroke();
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle=i%2?'#8e62f5':'#ff526d';
      ctx.strokeStyle='#eadfff';
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(0,-19);
      ctx.lineTo(3.2,-8);
      ctx.lineTo(0,-5);
      ctx.lineTo(-3.2,-8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle='#170d2b';
    ctx.strokeStyle='#a884ff';
    ctx.lineWidth=1.8;
    ctx.beginPath();
    ctx.moveTo(x,y-10);
    ctx.lineTo(x+9,y-4);
    ctx.lineTo(x+7,y+7);
    ctx.lineTo(x,y+11);
    ctx.lineTo(x-7,y+7);
    ctx.lineTo(x-9,y-4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*1.7);
    ctx.fillStyle='#ff526d';
    ctx.shadowColor='#ff315f';
    ctx.shadowBlur=14;
    ctx.beginPath();
    ctx.moveTo(0,-6);
    ctx.lineTo(4,0);
    ctx.lineTo(0,6);
    ctx.lineTo(-4,0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }else if(c.id==='bastion'){
    // Bastion: a compact armored fortress with three massive floating plates and a seismic core.
    ctx.globalAlpha=.2+pulse*.12;
    ctx.fillStyle='#f0ad58';
    ctx.shadowColor='#ffb84d';
    ctx.shadowBlur=28;
    ctx.beginPath();
    ctx.arc(x,y,19+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*.45);
    ctx.strokeStyle='#ffe2a8';
    ctx.lineWidth=1.4;
    ctx.globalAlpha=.9;
    ctx.beginPath();
    ctx.moveTo(0,-19);
    ctx.lineTo(16,-9);
    ctx.lineTo(16,9);
    ctx.lineTo(0,19);
    ctx.lineTo(-16,9);
    ctx.lineTo(-16,-9);
    ctx.closePath();
    ctx.stroke();
    for(let i=0;i<3;i++){
      const a=now*.65+i*Math.PI*2/3;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0,-14);
      ctx.rotate(-a*.7);
      ctx.fillStyle='#8e6030';
      ctx.strokeStyle='#ffe0a0';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(0,-8);
      ctx.lineTo(6,-4);
      ctx.lineTo(5,4);
      ctx.lineTo(0,7);
      ctx.lineTo(-5,4);
      ctx.lineTo(-6,-4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle='#ffd58a';
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(0,-4);
      ctx.lineTo(0,3);
      ctx.moveTo(-2,0);
      ctx.lineTo(2,0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle='#422b19';
    ctx.strokeStyle='#fff0cb';
    ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(x,y-8);
    ctx.lineTo(x+8,y);
    ctx.lineTo(x,y+8);
    ctx.lineTo(x-8,y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#ffd58a';
    ctx.shadowColor='#ffbd59';
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.arc(x,y,2.7+pulse,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
  }else if(c.id==='solace'){
    ctx.globalAlpha=.22+pulse*.16;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=24;
    ctx.beginPath();
    ctx.arc(x,y,15.5,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    for(let i=0;i<3;i++){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(now*(i%2?-.7:.55)+i*Math.PI/3);
      ctx.strokeStyle=i===1?'#fff':c.color;
      ctx.globalAlpha=.55+pulse*.25;
      ctx.lineWidth=1.1;
      ctx.beginPath();
      ctx.ellipse(0,0,8+i*2.2,3.5+i*.65,0,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    const blink=.18+.82*Math.pow(Math.max(0,Math.sin(now*5.2)),3),starR=5+blink*3.5,ray=9+blink*6;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.PI/4);
    ctx.globalAlpha=.55+blink*.45;
    ctx.fillStyle='#fff';
    ctx.shadowColor='#fff4c7';
    ctx.shadowBlur=8+blink*18;
    ctx.beginPath();
    ctx.moveTo(0,-ray);
    ctx.quadraticCurveTo(starR*.38,-starR*.38,ray,0);
    ctx.quadraticCurveTo(starR*.38,starR*.38,0,ray);
    ctx.quadraticCurveTo(-starR*.38,starR*.38,-ray,0);
    ctx.quadraticCurveTo(-starR*.38,-starR*.38,0,-ray);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }else if(c.id==='echo'){
    ctx.globalAlpha=.20+pulse*.18;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=27;
    ctx.beginPath();
    ctx.arc(x,y,15+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*.9);
    ctx.strokeStyle='#ffe5f4';
    ctx.lineWidth=1.5;
    ctx.globalAlpha=.95;
    ctx.beginPath();
    ctx.ellipse(0,0,18,8,0,0,Math.PI*2);
    ctx.stroke();
    ctx.rotate(Math.PI/2);
    ctx.beginPath();
    ctx.ellipse(0,0,18,8,0,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    for(let i=0;i<4;i++){
      const a=now*.55+i*Math.PI/2;
      ctx.save();
      ctx.translate(x+Math.cos(a)*12,y+Math.sin(a)*12);
      ctx.rotate(a);
      ctx.strokeStyle='#ffffff';
      ctx.fillStyle=c.color;
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(0,0,3.2,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle='#451837';
    ctx.strokeStyle='#ffe5f4';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.arc(x,y,7,0,Math.PI*2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#ffffff';
    ctx.beginPath();
    ctx.arc(x,y,2.5,0,Math.PI*2);
    ctx.fill();
  }else{
    ctx.globalAlpha=.22+pulse*.16;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=24;
    ctx.beginPath();
    ctx.arc(x,y,13.5,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    for(let i=0;i<3;i++){
      const a=now*.8+i*Math.PI*2/3;
      ctx.save();
      ctx.translate(x+Math.cos(a)*8,y+Math.sin(a)*8);
      ctx.rotate(a);
      ctx.fillStyle=c.color;
      ctx.strokeStyle='#ffe7bf';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.moveTo(0,-5);
      ctx.lineTo(3,0);
      ctx.lineTo(0,3.5);
      ctx.lineTo(-3,0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
  // Draw in arena coordinates after restoring the companion portrait scale.
  drawCompanionEffects(ctx,companionSprites,c.id,player,companionCombatState,skillFx,
  enemies,blackHole,clock,reducedMotion.matches);
}


// False Orders changes who a ship attacks, never who owns it. It still counts
// toward the objective. Turned ships can still damage one another.
function sirenActive(e){
  return e&&e.hp>0&&!e.inactive&&!e.husk&&!e.dead;
}
function sirenImmune(e){
  return e===blackHole||e.isMiniBoss||e.isFinalBoss||e.isBoss||e.titan||e.role==='boss'||e.role==='miniboss';
}
function sirenRanged(e){
  return e.role==='shooter'||e.role==='artillery';
}
function sirenSlots(){
  let count=0;
  for(const e of enemies)if(e.hp>0&&e.delusion>0&&!e.riftOrder)count++;
  return count;
}
function sirenPower(e,c){
  // Account for Rend separately. Never rewrite an enemy's base attack stat.
  e.sirenPower=1-(e.paranoiaStacks||0)*c.passive.reduction;
}
function tickSirenTarget(e,dt,c){
  if(e.delusion>0){
    e.delusion=Math.max(0,e.delusion-dt);
    if(!e.delusion){e.riftOrder=false;e.cd=Math.max(.4,e.cd||0);}
  }
  if(e.sirenLock>0)e.sirenLock=Math.max(0,e.sirenLock-dt);
  if(e.falseSignal>0||e.paranoia>0){
    if(e.falseSignal>0)e.falseSignal=Math.max(0,e.falseSignal-dt);
    if(e.paranoia>0){
      e.paranoia=Math.max(0,e.paranoia-dt);
      if(!e.paranoia)e.paranoiaStacks=0;
    }
    sirenPower(e,c);
  }
}

function deludeShip(e,duration,rift=false){
  if(!sirenActive(e)||sirenImmune(e))return;
  e.delusion=duration*((e.isElite||e.elite) ? .5 : 1);
  e.riftOrder=rift;
  e.turnCd=.12;
  // Cancel attacks already winding up and detach a latched Leech.
  e.telegraph=e.chargeWindup=e.chargeTime=e.chargeVx=e.chargeVy=0;
  if(e.attached){e.attached=false;e.sated=0;}
  if(e.id)for(const b of enemyShots)if(b.sourceId===e.id)b.life=0;
}

function sirenSignal(origin,target){
  skillFx.push({type:'companionSirenSignal',x:origin.x,y:origin.y,tx:target.x,ty:target.y,life:.36,max:.36});
}
function issueFalseOrders(c){
  const full=sirenSlots()>=c.basicAttack.maxTargets;
  let best=null,score=-Infinity;
  function consider(e){
    if(!sirenActive(e)||e.delusion>0)return;
    const immune=sirenImmune(e);
    if(full&&!immune)return;
    const d=dist(player,e);
    if(!immune&&d>c.stats.targetingRange+(e.r||0))return;
    // Expose an unmarked boss first. While the mark lasts, turn its escorts.
    const rank=immune?(e.falseSignal>0?-d:3000):1000+(sirenRanged(e)?600:0)+(e.isElite||e.elite?600:0)-d;
    if(rank>score){score=rank;best=e;}
  }
  for(const e of enemies)consider(e);
  consider(blackHole);
  if(!best)return false;
  if(sirenImmune(best)){
    best.falseSignal=c.basicAttack.duration;
    sirenPower(best,c);
  }else{
    // With no one left to attack, a new order would just stall the room.
    if(!sirenActive(blackHole)&&!enemies.some(e=>e!==best&&sirenActive(e)))return false;
    deludeShip(best,c.basicAttack.duration);
  }
  sirenSignal(companionWorldPosition(),best);
  sfx('companion_siren_signal');
  return true;
}

function sirenHit(target,damage,reflected=false){
  const c=getCompanion('siren');
  applyDamage(target,damage,reflected?c.color:'#ff81d9',false,reflected?'COMPANION RETURN SIGNAL':'COMPANION FALSE ORDERS');
  if(!sirenActive(target)||reflected)return;
  const passive=c.passive;
  target.paranoia=passive.duration;
  target.paranoiaStacks=Math.min(passive.maxStacks,(target.paranoiaStacks||0)+1);
  sirenPower(target,c);
  if(target.paranoiaStacks<passive.maxStacks||target.delusion>0||target.sirenLock>0||
     sirenImmune(target)||sirenSlots()>=c.basicAttack.maxTargets)return;
  target.sirenLock=passive.lockout;
  deludeShip(target,passive.conversion);
  sirenSignal(companionWorldPosition(),target);
}

// Turned fire has its own projectile list, so it cannot hit the pilot,
// drones or the convoy, even after the firing ship recovers or dies.
function sirenBolt(origin,target,damage,reflected=false){
  const angle=Math.atan2(target.y-origin.y,target.x-origin.x);
  companionCombatState.projectiles.push({x:origin.x,y:origin.y,target,angle,damage,reflected,life:3});
}
function advanceSirenBolts(dt,combat){
  for(const p of combat.projectiles){
    p.life-=dt;
    const t=p.target;
    if(!sirenActive(t)||p.life<=0){p.life=0;continue;}
    const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),step=dt*(p.reflected?480:330);
    p.angle=Math.atan2(dy,dx);
    if(d<=step+(t.r||0)+3){
      sirenHit(t,p.damage,p.reflected);
      p.life=0;
    }else{
      p.x+=dx*step/d;p.y+=dy*step/d;
    }
  }
  compactEffectsByLife(combat.projectiles);
}

function advanceDeludedShip(e,dt,moveFactor,fireStep){
  // Prefer unturned ships. If the whole pack is Deluded they fight each other.
  let target=null,score=Infinity;
  function consider(t){
    if(t===e||!sirenActive(t))return;
    const rank=dist(t,e)+(t.delusion>0?220:0);
    if(rank<score){score=rank;target=t;}
  }
  for(const t of enemies)consider(t);
  consider(blackHole);
  if(!target)return;
  const ranged=sirenRanged(e),reach=(e.r||0)+(target.r||0)+(ranged?260:6);
  const d=dist(e,target)||1;
  e.turnCd=Math.max(0,e.turnCd-fireStep);
  if(d>reach){
    if(e.rooted>0)return;
    const step=Math.min(d-reach,e.speed*moveFactor*dt)/d;
    e.x+=(target.x-e.x)*step;e.y+=(target.y-e.y)*step;
    return;
  }
  if(e.turnCd>0)return;
  e.turnCd=e.role==='artillery'?2.42:ranged?1.94:1.5;
  const damage=e.damage*(e.sirenPower??1)*getCompanion('siren').basicAttack.damageRatio;
  if(ranged)sirenBolt(e,target,damage*(e.role==='artillery'?1.15:1));
  else{
    skillFx.push({type:'companionSirenStrike',x:e.x,y:e.y,tx:target.x,ty:target.y,life:.2,max:.2});
    sirenHit(target,damage);
  }
}

function sirenExit(s){
  // Only search for a formation on a cast. Stay in view even on a small
  // arena where no point is 320 px away. Avoid depositing a pack on escorts.
  const pad=Math.min(65,W/5,H/5);
  const clamp=(v,max)=>Math.max(pad,Math.min(max-pad,v));
  let exit=null,best=-Infinity;
  function consider(x,y,pack){
    const p={x:clamp(x,W),y:clamp(y,H)};
    const d=dist(player,p);
    if(pack&&d<s.distance)return;
    let score=d;
    if(pack){
      score=1e5-d;
      for(const t of enemies)if(sirenActive(t)&&dist(t,p)<105)score+=1e4;
    }
    if(defenseShip&&dist(defenseShip,p)<165)score-=1e7;
    if(score>best){best=score;exit=p;}
  }
  for(const e of enemies)if(sirenActive(e)&&dist(e,player)>=s.distance)consider(e.x,e.y,true);
  for(const x of [pad,W-pad])for(const y of [pad,H-pad])consider(x,y,false);
  return exit;
}
function castSirenRift(c){
  const s=c.signature;
  let group,ships=0;
  for(const e of enemies){
    if(e.hp<=0||sirenImmune(e))continue;
    ships++;
    if(!sirenActive(e)||e.delusion>0||dist(player,e)>s.radius)continue;
    (group??=[]).push(e);
  }
  if(!group||group.length<s.trigger){
    if(ships)return false;
    // Only return ordinary incoming projectiles with a live source.
    // Jets, hazards, telegraphs and homing attacks never enter this list.
    let returned=0;
    for(const b of enemyShots){
      if(b.life<=0||b.homing||dist(b,player)>s.radius||
         (player.x-b.x)*b.vx+(player.y-b.y)*b.vy<=0)continue;
      const source=b.sourceId==='singularity'?blackHole:enemies.find(e=>e.id&&e.id===b.sourceId);
      if(!sirenActive(source)||!sirenImmune(source))continue;
      b.life=0;
      sirenBolt(b,source,b.damage??12,true);
      if(++returned===s.capacity)break;
    }
    if(!returned)return false;
  }else{
    // Protect the flanks first when more than eight ships surround Corvus.
    const swing=core.id==='corvus'&&skillFx.find(f=>f.type==='reapingArc'&&f.life>0);
    function priority(e){
      const angle=Math.atan2(e.y-player.y,e.x-player.x);
      const inReach=swing&&Math.cos(angle-swing.angle)>=Math.cos(swing.half);
      return dist(e,player)+(inReach?s.radius:0);
    }
    group.sort((a,b)=>priority(a)-priority(b));
    group.length=Math.min(s.capacity,group.length);
    const exit=sirenExit(s);
    skillFx.push({type:'companionSirenRift',...exit,phase:Math.PI,life:.65,max:.65});
    for(const [i,e] of group.entries()){
      const a=i*Math.PI*2/group.length,spread=group.length>5?42:28;
      const x=exit.x+Math.cos(a)*spread,y=exit.y+Math.sin(a)*spread;
      skillFx.push({type:'companionSirenTransit',x:e.x,y:e.y,tx:x,ty:y,
        hull:e.type,size:e.span??Math.round(e.r*3.1),
        originX:player.x,originY:player.y,destinationX:exit.x,destinationY:exit.y,life:.38,max:.38});
      e.x=x;e.y=y;
      deludeShip(e,s.duration,true);
      e.turnCd=.28;
    }
  }
  skillFx.push({type:'companionSirenRift',x:player.x,y:player.y,life:.65,max:.65});
  sfx('companion_siren_rift');
  return true;
}

function updateSiren(dt,c){
  const combat=companionCombatState;
  for(const e of enemies)tickSirenTarget(e,dt,c);
  if(blackHole)tickSirenTarget(blackHole,dt,c);
  advanceSirenBolts(dt,combat);
  // Resolve a group before a simultaneous basic can remove its third ship.
  combat.attackTimer-=dt;
  if(player.veilWindow>0)return;
  if(!combat.signatureCooldown&&castSirenRift(c)){
    combat.signatureCooldown=c.signature.cooldown;
    combat.signatureTimer=.65;
  }
  if(combat.attackTimer<=0)combat.attackTimer=issueFalseOrders(c)?c.stats.attackInterval:.15;
}


let trainingSession=null;

function startTraining(){
  showTrainingMenu('basic',state==='worldselect'?showWorldSelect:showMainMenu);
}

function launchTraining(id,index,full,back){
  const chapters=trainingChapters(id);
  if(!Number.isInteger(index)||!chapters[index]||(id!=='basic'&&!isCoreUnlocked(id)))return;
  const coreId=id==='basic'?'ember':id;
  trainingSession={id,index,full,back,total:chapters.length};
  currentWorld=-1;
  loadSectorGraphics(-1,id==='basic'?'Basic Training':'Core Training',()=>start(),coreId);
}

function chapterIcon(id,task){
  if(task.id==='combo')return guideSymbol('Abilities');
  if(id==='basic')return guideSymbol({move:'crit',dash:'rate',attack:'attack',skill:'speed',ultimate:'Evolutions',portal:'Overview'}[task.id]);
  return abilityIcon(id,{attack:0,skill:2,ultimate:3}[task.id],'✦');
}

function trainingLessons(c,id){
  const chapters=trainingChapters(id),done=completedChapters(saveData,id);
  const basic=id==='basic',locked=!basic&&!isCoreUnlocked(id);
  const heading=basic?`<div class="guide-heading">
    <div class="guide-element"><i></i>Flight School</div>
    <h2 id="menuHeading">Flight basics</h2>
    <div class="guide-access">${guideSymbol('Overview')} Ember Core</div>
  </div>`:guideIdentity(c);
  const keyNames={attack:'Basic attack',skill:'Skill',ultimate:'Ultimate',combo:'Combo'};
  const touch=touchFlight();
  const lessons=chapters.map((task,i)=>{
    let hint=touch?task.touch:task.hint;
    if(basic&&task.id==='attack'&&saveData.attackMode==='lmb'){
      hint=touch?'Hold a drone to fire at it.':'Hold the left mouse button to fire at a drone.';
    }
    return `<button type="button" class="lesson-button" data-course="${i}" ${locked?'disabled':''}>
      <span class="lesson-number">${chapterIcon(id,task)}</span>
      <span><strong><em>${basic?String(i+1).padStart(2,'0'):keyNames[task.id]}</em>${task.title}</strong><small>${hint}</small></span>
      ${locked?guideSymbol('lock'):done.includes(task.id)?'<span class="lesson-done" aria-label="Completed">✓</span>':guideSymbol('next')}
    </button>`;
  }).join('');
  return guideStage(c.id)+`<div class="guide-reading" role="region" aria-label="Training chapters">
    ${heading}
    <div class="course-summary"><span>Chapters</span><b>${done.length} / ${chapters.length}</b></div>
    <button type="button" class="course-all" data-course="all" ${locked?'disabled':''}>
      ${locked?guideSymbol('lock')+' Training locked':'Start full course '+guideSymbol('next')}
    </button>
    ${lessons}
  </div>`;
}

function showTrainingMenu(initialId,back){
  state='training-menu';
  clearToast();
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal unified-codex-modal core-codex-modal training-menu';
  modal.innerHTML=`<nav class="unified-codex-tabs" aria-label="Training courses">
    <button type="button" id="trainingBack" class="unified-codex-back" aria-label="Back">←</button>
    <button type="button" data-training="basic">Basic Training</button>
    <button type="button" data-training="cores">Core Training</button>
  </nav>
  <div class="unified-codex-content">
    <div class="core-guide">${guideRoster()}<div class="guide-body"></div></div>
  </div>`;
  $('trainingBack').onclick=back;
  const tabs=modal.querySelectorAll('[data-training]');
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]');
  let index=Math.max(0,cores.findIndex(c=>c.id===initialId));
  let id;
  function select(next,basic=false){
    index=(next+cores.length)%cores.length;
    const c=basic?cores.find(item=>item.id==='ember'):cores[index];
    id=basic?'basic':c.id;
    guide.dataset.training=basic?'basic':'cores';
    for(const tab of tabs){
      if(tab.dataset.training===guide.dataset.training)tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
    guide.style.setProperty('--tint',c.color);
    if(!basic){
      for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===id);
      roster[index].scrollIntoView({block:'nearest',inline:'center'});
    }
    body.innerHTML=trainingLessons(c,id);
    if(basic)for(const arrow of body.querySelectorAll('[data-step]'))arrow.remove();
    body.scrollTop=0;
    syncScreenGraphics();
  }
  for(const tab of tabs)tab.onclick=()=>select(index,tab.dataset.training==='basic');
  roster.forEach((button,i)=>{
    button.onclick=()=>select(i);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();
      select(i+(e.key==='ArrowRight'?1:-1));
      roster[index].focus({preventScroll:true});
    };
  });
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.step){
      select(index+Number(b.dataset.step));
      body.querySelector('[data-step="'+b.dataset.step+'"]').focus({preventScroll:true});
    }else if(b.dataset.course!==undefined){
      const full=b.dataset.course==='all';
      launchTraining(id,full?0:Number(b.dataset.course),full,back);
    }
  };
  select(index,initialId==='basic');
}


// A chapter starts with the stock core, independent of loadout, previous
// chapter, and saved campaign. Only chapter completion is persisted.
let drill=null;
function beginDrill(index){
 trainingSession.index=index;
 drill=createDrill(index,trainingSession.id);
 const id=drill.coreId;
 player=newPlayer();
 applyCoreDefaults(cores.find(c=>c.id===id),{});
 energy=0;
 room=index+1;
 enterRoom();
 state='playing';
 player.roomEntry=null;
 player.x=W*.5;player.y=H*.52;
 dash=0;dashCooldown=0;dashTrails=[];
 player.dashCharges=1;
 player.skillCooldown=0;
 movement.clear(true);
 spawnTimer=Infinity;
 stageXpCap=0;
 // The first run through E demonstrates the normal 15-energy gain.
 if(drill.id==='skill')energy=85;
 if(drill.id==='ultimate'||drill.id==='combo')energy=100;
 if(drill.id==='move'){
  objectiveNodes=[{x:W*.5+Math.min(W*.24,200),y:player.y,r:32}];
 }else if(drill.pattern){
  const attack=drill.id==='attack';
  const skill=drill.id==='skill'||drill.id==='combo';
  if(id==='corvus'&&drill.id==='ultimate')player.crows=5;
  const radius=skill&&id==='ember'?66:skill&&id==='nova'?116:155;
  const practiceRange=id==='corvus'?core.range*.9:208;
  const range=Math.min(W*.32,H*.32,attack?practiceRange:radius);
  if(skill&&id==='nature')player.hp-=20;
  if(drill.id==='ultimate'&&id==='vengeance')player.hp=Math.ceil(player.maxHp/2);
  if(id==='remielle'&&(drill.id==='ultimate'||drill.id==='combo'))player.voidflares=3;
  const hp=drill.id==='combo'?240:attack?drill.hp:skill?80:140;
  for(const [i,offset] of trainingTargets(drill).entries()){
   enemies.push({id:'drone-'+i,x:player.x+offset.x*range,y:player.y+offset.y*range,
    ...tutorialWorld.enemies[0],armor:enemyArmor(tutorialWorld.enemies[0]),hideLabel:true,r:13,hp,maxHp:hp,speed:attack?22:10,cd:0,slow:0,burn:0,frozen:0,
    rooted:drill.id==='ultimate'&&id==='nature'?6:0});
  }
 }else if(drill.id==='portal'){
  state='portal';
  portals=[
   {color:'#83ffc5',icon:'repair',label:'REPAIR',desc:'Restore HP'},
   {color:'#ffe38a',icon:'star',label:'UPGRADE',desc:'Gain a perk'}
  ];
  layoutRoutes(portals,W,H,1);
  selectedPortal=hoveredPortal=null;
 }
 $('phase').textContent=trainingTitle();
 updateUI();
}

function trainingTitle(){
 const title=drill.courseId==='basic'?'BASIC TRAINING':core.name;
 return title+' · '+(drill.index+1)+' / '+drill.total;
}

function trainingAction(id){
 if(!drill)return true;
 if(!drill.done)return drill.action===id;
 if(drill.action!=='skill'&&drill.action!=='ultimate')return false;
 // Let players use the empowered shots and Aether's second casts.
 if(id==='attack')return true;
 return drill.coreId==='nova'&&id===drill.action&&!!recastField(id==='ultimate');
}

function tickTraining(dt){
 if(!drill||state!=='playing')return;
 if(drill.id==='move'&&!drill.done){
  const beacon=objectiveNodes[0];
  if(dist(player,beacon)<=beacon.r+player.r){
   beacon.captured=true;
   drill.record('move');
  }
 }
 if(drill.done&&!drill.acknowledged){
  drill.acknowledged=true;
  if(completeChapter(saveData,drill.courseId,drill.id))persist();
  burst(player.x,player.y,'#71ffca',15);
  sfx('ui');
 }
 // Once a recast has released the field, show its impact and move on.
 const released=drill.done&&drill.coreId==='nova'&&
  ((drill.id==='skill'&&!recastField(false))||(drill.id==='ultimate'&&!recastField(true)));
 if(released)drill.releaseTime=(drill.releaseTime||0)+dt;
 if(drill.advance(dt)||drill.releaseTime>=1.5){
  if(trainingSession.full&&drill.index+1<drill.total)beginDrill(drill.index+1);
  else finishTraining();
 }
}

function leaveTraining(next){
 endUltimateCinematic();
 drill=null;trainingSession=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 roomTransition=portalTransition=null;
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 natureDrones=[];elementalSummons=[];
 player=core=null;
 next();
}

function returnToChapters(){
 const {id,back}=trainingSession;
 leaveTraining(()=>showTrainingMenu(id,back));
}

function finishTraining(){
 const {id,index,full,back}=trainingSession;
 state='tutorialcomplete';
 // Portal entry completes via the route transition, outside tickTraining.
 if(drill.done&&completeChapter(saveData,id,drill.id))persist();
 const next=index+1;
 const choices=[];
 if(id==='basic'&&next===drill.total)choices.push({glyph:menuIcon('target'),title:'CORE TRAINING',
  action:()=>leaveTraining(()=>showTrainingMenu('ember',back))});
 if(!full&&next<drill.total)choices.push({glyph:menuIcon('play'),title:'NEXT CHAPTER',
  action:()=>leaveTraining(()=>launchTraining(id,next,false,back))});
 choices.push(
  {glyph:'↻',title:full?'TRAIN AGAIN':'RETRY CHAPTER',action:()=>leaveTraining(()=>launchTraining(id,full?0:index,full,back))},
  {glyph:menuIcon('target'),title:'CHOOSE CHAPTER',action:returnToChapters},
  {glyph:menuIcon('play'),title:saveData.campaignCheckpoint?'RESUME RUN':'CHOOSE SECTOR',
   action:()=>leaveTraining(saveData.campaignCheckpoint?resumeCampaign:showWorldSelect)},
  {glyph:'⌂',title:'MAIN MENU',action:()=>leaveTraining(showMainMenu)}
 );
 showModal(trainingTitle(),full?'TRAINING COMPLETE':'CHAPTER COMPLETE',drill.title,choices);
 $('modal').classList.add('training-results');
}

function pauseTraining(){
 returnBuildPanelHome();
 showModal(trainingTitle(),'PAUSED',drill.title,[
  {glyph:menuIcon('play'),title:'RESUME',action:resumeGame},
  {glyph:'◈',title:'ORBITAL BUILD',action:showOrbitalBuild},
  {glyph:'↻',title:'RETRY TASK',action:()=>{
   endUltimateCinematic();beginDrill(drill.index);hideModal();last=performance.now();
  }},
  {glyph:menuIcon('target'),title:'CHOOSE CHAPTER',action:returnToChapters},
  {glyph:menuIcon('settings'),title:'SETTINGS',action:()=>showSettings('paused')},
  {glyph:'⌂',title:'EXIT TRAINING',action:()=>leaveTraining(showMainMenu)}
 ]);
 $('modal').classList.add('pause-menu','training-pause');
}

function drawTraining(){
 if(drill?.id!=='move'||drill.done)return;
 const beacon=objectiveNodes[0],t=reducedMotion.matches?0:combatVisuals.time;
 const angle=Math.atan2(beacon.y-player.y,beacon.x-player.x);
 const length=dist(player,beacon);
 ctx.save();
 ctx.translate(player.x,player.y);ctx.rotate(angle);
 ctx.fillStyle='#ffe69b';
 for(let x=32+(t*24)%22;x<length-44;x+=22){
  ctx.fillRect(x,-2,6,4);
 }
 ctx.translate(length,0);ctx.rotate(-angle);
 ctx.lineWidth=2;ctx.strokeStyle='#ffe394';
 ctx.beginPath();ctx.arc(0,0,beacon.r,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#ffba4629';ctx.fill();
 ctx.fillStyle='#ffe394';
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI/2);
  ctx.fillRect(-2,beacon.r-5,4,12);
 }
 ctx.rotate(Math.PI/4);
 const d=10+Math.sin(t*4)*2;
 ctx.fillRect(-d,-d,2*d,2*d);
 ctx.fillStyle='#433019';ctx.fillRect(-4,-4,8,8);
 ctx.restore();
}


// Runtime bridge for the endless arena. A run is committed only on deploy,
// so backing out of core selection never discards an existing checkpoint.
let survival=null,survivalData,saveAt=0,survivalSaved=true;
try{survivalData=readSurvival(localStorage.getItem(survivalKey));}
catch{survivalData=readSurvival(null);survivalSaved=false;}

function storeSurvival(data){
 survivalData=data;
 if(developerMode)return true;
 try{
  localStorage.setItem(survivalKey,JSON.stringify(data));
  survivalSaved=true;
 }catch{survivalSaved=false;}
 return survivalSaved;
}

// Write the receipt in the same save as the balance. Replaying a checkpoint
// after a reload or an interrupted save can only pay the difference.
function bankSurvivalFragments(){
 const total=survivalFragments(survival);
 if(!total)return true;
 const receipt=saveData.lastSurvivalAward;
 const paid=receipt?.id===survival.rewardId?receipt.total:0;
 if(total<=paid)return true;
 saveData.coreCurrency=(saveData.coreCurrency||0)+total-paid;
 saveData.lastSurvivalAward={id:survival.rewardId,total};
 if(persist())return true;
 saveData.coreCurrency-=total-paid;
 saveData.lastSurvivalAward=receipt;
 return false;
}

function saveSurvival(){
 if(!survival||!core||!player||player.hp<=0||state==='dead')return false;
 saveAt=roomTime+12;
 try{
  const payload=packArena({
   width:W,height:H,camera,run:survival,player,build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,
   shards,energy,kills,ultLevel,roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,
   bullets,lasers,xpDrops,elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
   environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
   ultimateCinematic,clock:performance.now()
  });
  const stored=storeSurvival({...survivalData,checkpoint:{version:1,coreId:core.id,tier:evolutionTier(core.id,player),level,time:roomTime,
   score:survivalScore(survival,roomTime),payload}});
  survivalSaved=stored&&bankSurvivalFragments();
  return survivalSaved;
 }catch{survivalSaved=false;return false;}
}

function startSurvival(resume=false){
 let arena=null;
 if(resume){
  try{
   const check=survivalData.checkpoint;
   arena=unpackArena(check.payload);
   if(!cores.some(c=>c.id===check.coreId))throw Error('Unknown core');
  }catch{showSurvivalMenu('Unable to load this run. Your records are still available.');return;}
 }
 survival=arena?.run||newSurvival();
 // A checkpoint from before fragment awards gets one stable receipt key.
 if(!survival.rewardId)survival.rewardId='legacy-'+arena.clock+'-'+arena.roomTime;
 currentWorld=3;
 start(resume);
 if(!arena){
  xpNext=survivalXPRequired(level);
  return;
 }
 core=cores.find(c=>c.id===survivalData.checkpoint.coreId);
 element=nativeElementForCore(core.id);
 // The saved player already has the loadout and temporary modifiers applied.
 player=Object.assign(newPlayer(),arena.player,{core,element});
 restoreCoreArmor(player,core);
 natureDrones=player.natureDrones||[];
 Object.assign(camera,arena.camera);
 ({build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,shards,energy,kills,ultLevel,
  roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,bullets,lasers,xpDrops,
  elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
  environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
  ultimateCinematic}=arena);
 syncCoreRelics(player,build);
 restoreAscension();
 if(!player.weaponScalingV2&&player.voidWeaponStatBonusesApplied){
   player.damage-=player.voidWeaponDamageBonus||0;
   player.weaponScalingV2=true;
 }
 // Runs from before the boss clock may already have a Warden or a pending arrival.
 if(!Number.isFinite(survival.nextBoss)){
  survival.bossDeck=[];
  survival.nextBoss=survival.bossPending?roomTime:Math.max(45,roomTime+10);
  delete survival.bossPending;
  for(const e of enemies)if(e.isMiniBoss)Object.assign(e,{isBoss:true,pattern:'fan',art:7});
 }
 // Carry the fraction earned on an older XP bar into the new table once.
 const required=survivalXPRequired(level);
 if(xpNext!==required){
  xp=xpNext>0?Math.min(required-1,Math.round(xp*required/xpNext)):0;
  xpNext=required;
 }
 elementalSummons=activePrismSummons(elementalSummons,core.id,ultLevel);
 // Earlier saves predate DEF and used the unboosted attack curve.
 // Upgrade once, preserving missing HP and the ratio of Aether's ATK debuff.
 for(const e of enemies){
  const sample=pressure(e.scaledAt??roomTime);
  e.scaledAt??=roomTime;
  if(e.armor==null)scaleSurvivalAttack(e,sample.damage/sample.baseDamage);
  e.armor=enemyArmor(e,sample.armor);
 }
 resumeSurvivalMarks(arena.clock);
 // Portal-era runs stopped the event clock after a single encounter.
 // Keep any live objective, purchases and fleet, then restart the rotation.
 if(survival.routed||player.routeFork||player.route){
  survival.deck=['shop'];
  survival.nextEvent=Math.max(firstMarketAt,roomTime+7);
  if(player.routeFork){
   // A saved fork already paid its route bonus, but not the wave reward.
   player.inv=Math.max(player.inv||0,1.25);
   advanceSurvivalWave();
  }
  delete player.routeFork;
  delete player.route;
  delete player.lastMarketStock;
  delete survival.routed;
  delete survival.routeClock;
 }
 locateSurvivalEvent();
 reflowRoom(arena.width,arena.height);
 saveAt=roomTime+12;
 combatStatsDirty=true;
 state='playing';
 $('phase').textContent='SURVIVAL';
 updateUI();last=performance.now();
 if(coreEvolutionQueue.length)showCoreEvolution();
 else if(levelUpsPending)showLevelUp();
 else hideModal();
}

// Rebase wall-clock debuffs so time outside the game doesn't consume them.
function resumeSurvivalMarks(clock){
 const now=performance.now();
 for(const e of enemies)for(const key of ['companionDeathMarkUntil','echoMarkUntil','flashUltVulnerabilityUntil']){
  if(e[key])e[key]=now+Math.max(0,e[key]-clock);
 }
}

function leaveSurvival(){
 station=null;
 endUltimateCinematic();
 returnBuildPanelHome();
 pausedPageNodes=null;pendingCoreSkill=false;
 survival=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 natureDrones=[];elementalSummons=[];xpDrops=[];
 player=core=null;
 showSurvivalMenu();
}

function finishSurvival(){
 if(state==='dead')return;
 state='dead';movement.clear(true);sfx('defeat');
 const result={coreId:core.id,time:roomTime,wave:survival.wave,kills,level,
  score:survivalScore(survival,roomTime),combo:survival.bestCombo,bosses:survival.bosses,fragments:survivalFragments(survival)};
 const record=result.score>survivalData.bestScore;
 const paid=bankSurvivalFragments();
 storeSurvival(recordSurvival(survivalData,result));
 survivalSaved=survivalSaved&&paid;
 showSurvivalResult(result,record);
}

function spawnSurvivalPack(count,threat,boss=false){
 const wave=survival.wave;
 // Later packs increasingly cut across a moving pilot's path. Keep the
 // same approach distance and random spread, including during Frenzy.
 const intercept=!boss&&(movement.x||movement.y)&&Math.random()<threat.interceptChance;
 const direction=intercept?Math.atan2(movement.y,movement.x)+rand(-.72,.72):Math.random()*Math.PI*2;
 for(let i=0;i<count&&enemies.length<fleetSlots(blackHole);i++){
  // Packs alternate flanks. Larger screens should not buy extra seconds
  // of safety, so use a fixed approach distance with a brief warp shimmer.
  const a=direction+i*2.4+rand(-.18,.18);
  const distance=rand(340,430);
  const pool=worlds[Math.floor(Math.random()*Math.min(4,wave))].enemies;
  const roles=pool.filter(s=>({chaser:1,runner:1,shooter:2,tank:3,hunter:3,rammer:4,artillery:5,warden:6}[s.role]||1)<=wave);
  const spec=pick(boss?roles:patrolPool(roles,enemies,wave,'wave'));
  const chief=boss?nextBoss(survival,enemies):null;
  const elite=!boss&&threat.eliteChance>0&&Math.random()<threat.eliteChance;
  const evolutionScale=player.ascension>=15?1+Math.min(boss?.16:.08,Math.max(0,wave-4)*.015):1;
  const hp=Math.round(evolutionScale*threat.hp*(boss?threat.wardenHull*(chief.titan?1.28:1):spec.hp*(elite?2.3:1)));
  const e={...spec,id:'horde-'+Math.random().toString(36).slice(2),
   x:player.x+Math.cos(a)*distance,y:player.y+Math.sin(a)*distance,
   role:boss?'miniboss':spec.role,type:spec.type,
   r:boss?34:elite?15:spec.role==='tank'?13:10,color:elite?'#ffd168':spec.color,
   ...chief,isBoss:boss,
   hp,maxHp:hp,scaledAt:roomTime,isMiniBoss:boss,isElite:elite,cd:rand(1.1,1.9),
   speed:threat.speed*(chief?.titan ? .74 : boss ? .86 : spec.speed),
   damage:threat.damage*(boss?1.35:spec.damage)*(elite?1.3:1),
   slow:0,burn:0,frozen:0,frostStacks:0,telegraph:0,shieldHp:0,shieldMax:0,
   shieldPulse:rand(1,2),chargeTime:0,chargeWindup:0,chargeVx:0,chargeVy:0};
  if(e.role==='mimic'){e.inactive=true;e.baitTime=8;}
  e.armor=enemyArmor(e,threat.armor);
  enemies.push(e);
  if(boss){
   (survival.cinematics??=[]).push({...chief,defeated:false});
   sfx('portal');
  }
  burst(e.x,e.y,e.color,boss?26:5);
 }
}

function locateSurvivalEvent(){
 const event=survival.event;
 // Use the existing sector camera, radar, and resize path for beacons.
 objectiveNodes=event&&['shop','relay','cache','circuit','ring'].includes(event.kind)?[event]:[];
}

function openEncounter(){
 const kind=nextEncounter(survival);
 const event=encounterRules(kind,survival.wave);
 const point=kind==='ring'?player:eventPoint(player,W,H,rand(0,Math.PI*2));
 event.x=point.x;
 event.y=point.y;
 if(kind==='shop'){
  const picks=randomPerks(levelPerks(),core.id==='corvus'?3:2);
  event.stock=picks.map((perk,i)=>({title:perk.title,cost:25+10*i+3*(survival.wave-1),sold:false}));
  if(core.id!=='corvus')event.stock.push({repair:true,title:'HP REPAIR',cost:15,sold:false});
 }
 survival.event=event;
 survival.notice=null;
 locateSurvivalEvent();
 sfx('portal');
}

function canBuyRepair(){
 if(core.id==='corvus')return false;
 if(!player.vengeanceBloodConversion)return player.hp<player.maxHp;
 return (player.vengeanceShieldHp||0)+(player.vengeanceHealingShield||0)<1.5*player.maxHp;
}

function fieldMarketAlternatives(stock,perks){
 return perks.filter(perk=>!stock.some(item=>item.title===perk.title)&&perkAvailable(perk));
}

function rerollSurvivalMarket(){
 const event=survival?.event;
 if(state!=='playing'||!canTrade(event,player,ultimateCinematic))return;
 const slots=event.stock.filter(item=>!item.repair&&!item.sold);
 if(!slots.length)return;
 const picks=randomPerks(fieldMarketAlternatives(event.stock,levelPerks()),slots.length);
 if(!picks.length)return;
 // Keep prices, purchases and the repair slot fixed for this visit.
 event.stock=event.stock.map(item=>{
  if(item.repair||item.sold||!picks.length)return item;
  return {...item,title:picks.pop().title};
 });
 sfx('ui');updateUI();saveSurvival();
}

function buySurvivalItem(index){
 const event=survival?.event;
 if(state!=='playing'||!canTrade(event,player,ultimateCinematic))return;
 const item=event.stock[index];
 if(!item||item.sold||shards<item.cost)return;
 if(item.repair){
  if(!canBuyRepair())return;
  restoreHull(Math.ceil(player.maxHp*.3));
 }else{
  const perk=levelPerks().find(o=>o.title===item.title);
  if(!perk||!perkAvailable(perk))return;
  const before=build.length;
  perk.action();
  if(build.length===before)build.push(perk.title);
 }
 item.sold=true;
 shards-=item.cost;
 sfx('level');updateUI();
 saveSurvival();
}

function secureEncounter(event){
 const {kind}=event;
 const points={relay:450,cache:200,circuit:400,bounty:500,gauntlet:750,storm:300,ring:350}[kind]+(event.tier??0)*75;
 survival.events++;
 saveAt=0;
 survival.eventScore+=points;
 survival.notice={text:eventNames[kind]+' · +'+points+' PTS',until:roomTime+2.4};
 addShards(kind==='relay'?45:30);
 addEnergy(kind==='relay'?35:15);
 if(kind==='relay')restoreHull(Math.ceil(player.maxHp*.25));
 if(kind==='cache')for(const orb of xpDrops){orb.x=player.x;orb.y=player.y;}
 burst(player.x,player.y,'#84ffd4',28);
 sfx('level');
}

function tickEncounter(dt){
 const event=survival.event;
 if(!event)return;
 const outcome=updateEvent(event,dt,dist(player,event)<=event.r);
 if(outcome==='advance'){
  burst(event.x,event.y,'#89aaff',16);
  Object.assign(event,eventPoint(player,W,H,rand(0,Math.PI*2)));
  sfx('portal');
  return;
 }
 if(outcome==='active'){
  if(event.kind==='storm'||event.kind==='gauntlet'||event.kind==='ring'){
   advanceHazard(event,player,movement,dt,()=>{
    damagePlayer(pressure(roomTime).baseDamage*1.15,false);
    burst(player.x,player.y,'#ff8166',12);
   });
  }
  return;
 }
 if(outcome==='secured')secureEncounter(event);
 survival.event=null;
 survival.nextEvent=roomTime+rand(7,11)-(event.tier??0);
 locateSurvivalEvent();
}

function scaleSurvivalAttack(e,factor){
 if(Number.isFinite(e.damage))e.damage*=factor;
 if(Number.isFinite(e.aetherBaseDamage))e.aetherBaseDamage*=factor;
}

function advanceSurvivalWave(){
 const wave=waveAt(roomTime);
 if(wave>survival.wave){
  survival.wave=wave;
  // A full screen of early enemies cannot freeze the difficulty curve.
  const now=pressure(roomTime);
  for(const e of enemies){
   // A fresh spawn just before the wave changes has already received
   // most of this increase. Older checkpoints lack the sample time.
   const before=pressure(e.scaledAt??Math.max(0,roomTime-waveSeconds));
   e.scaledAt=roomTime;
   e.speed*=now.speed/before.speed;
   scaleSurvivalAttack(e,now.damage/before.damage);
   // HP is locked at spawn so crossing a wave never heals a wounded enemy.
   e.armor=enemyArmor(e,now.armor);
  }
  if(player.repairMatrix)restoreHull(8*Math.min(3,player.repairMatrix));
  addShards(12);
  saveAt=0;
  spawnTimer=0;
 }
}

function tickSurvival(dt){
 advanceSurvivalWave();
 if(!survival.event&&roomTime>=survival.nextEvent)openEncounter();
 tickEncounter(dt);
 if(state==='dead')return;
 spawnTimer-=dt;
 const due=roomTime>=survival.nextBoss;
 if(spawnTimer>0&&!due)return;
 const slots=fleetSlots(blackHole);
 let active=0;
 for(const enemy of enemies)if(enemy.isMiniBoss&&enemy.hp>0)active++;
 // From the fourth arrival onward a surviving boss can have company.
 // A delayed arrival cannot build up a queue of back-to-back spawns.
 if(due&&active<(roomTime>=210?2:1)&&enemies.length<slots){
  spawnSurvivalPack(1,pressure(roomTime),true);
  active++;
  survival.nextBoss=roomTime+bossInterval(roomTime);
 }
 if(spawnTimer>0)return;
 const threat=pressure(roomTime);
 const kind=survival.event?.kind;
 const hunt=kind==='bounty'||kind==='gauntlet';
 const surge=kind==='rush'?6:hunt?3:0;
 // Reserve the second slot before the first wave can reach the sector limit.
 const capacity=Math.min(threat.cap+surge,slots-(2-active));
 const free=capacity-enemies.length;
 if(free>0)spawnSurvivalPack(Math.min(free,threat.batch),threat);
 spawnTimer=threat.interval*(kind==='rush'?.45:hunt?.65:1);
}

function checkpointSurvivalOnHide(){
 if(survival&&core&&player&&state!=='dead')saveSurvival();
}
window.addEventListener('pagehide',checkpointSurvivalOnHide);


// Survival menus share the game's keyboard navigation and perk icon set.
function survivalBoard(label,title,content,back){
 clearToast();
 $('overlay').classList.remove('hidden','closing');
 const modal=$('modal');
 modal.className='modal survival-board';
 renderDeck(menuHeading(label,title,'skull','survivalBack',back===showMainMenu?'main menu':'Survival'),content);
 $('survivalBack').onclick=back;
 $('overlay').scrollTop=0;
}

function showSurvivalMenu(error=''){
 state='survivalMenu';
 syncScreenGraphics();
 $('phase').textContent='SURVIVAL';
 const {checkpoint:check,bestScore,longest,recent}=survivalData;
 const selected=cores.find(c=>c.id===check?.coreId);
 const resume=selected&&!error;
 survivalBoard('ENDLESS MODE','SURVIVAL',`
  <div class="endless-records">
   <div>${icon('crown','♛')}<span>HIGH SCORE<b>${metricFormat.format(bestScore)}</b></span></div>
   <div>${icon('clock','◷')}<span>LONGEST RUN<b>${clockText(longest)}</b></span></div>
  </div>
  <div class="endless-rules">
   <p>${icon('attack','⚔')}<span><b>Survive as long as you can.</b> Waves get harder every 30s. The first boss arrives at 45s. Dodge the marked firing lanes.</span></p>
   <p>${icon('star','✦')}<span>Earn 10 points per second. Chain kills within 4s for up to 2× points. Earn 1 Nexus Fragment per wave, 2 per objective and 5 per boss.</span></p>
   <p>${icon('shop','▣')}<span>Combat continues in the gold market ring. Spend Void Shards on perks or repairs. Tap an offer or press 1–3. Press R to reroll for free.</span></p>
  </div>
  ${error?'<p role="alert">'+error+'</p>':''}
  <div class="endless-actions">
   ${resume?`<button class="endless-play" id="resumeSurvival">RESUME <small>${selected.name} · LV ${check.level} · ${clockText(check.time)}</small></button>`:''}
   <button id="newSurvival" class="${resume?'':'endless-play'}">${resume?'NEW RUN':'CHOOSE CORE'} →</button>
  </div>
  ${recent.length?`<details class="endless-history"><summary>Recent runs</summary>${recent.map(row=>
    `<div><b>${cores.find(c=>c.id===row.coreId)?.name||'CORE'}</b><span>${clockText(row.time)}${row.fragments!=null?" · "+row.fragments+" fragments":""}</span><strong>${metricFormat.format(row.score)} PTS</strong></div>`).join('')}</details>`:''}
  <div class="endless-note">${survivalSaved?'Separate save in this browser · Campaign progress stays intact':'Browser storage unavailable · Progress may not persist'}</div>`,showMainMenu);
 const launch=resume=>loadSectorGraphics('survival','Survival',()=>startSurvival(resume),resume&&check.coreId,check?.tier);
 if(resume)$('resumeSurvival').onclick=()=>launch(true);
 $('newSurvival').onclick=()=>{
  if(!check)return launch(false);
  confirmInGame('NEW SURVIVAL RUN?','Deploying a core replaces your Survival checkpoint. Your Campaign run stays saved.','CHOOSE CORE',()=>launch(false),()=>showSurvivalMenu());
 };
}

function pauseSurvival(){
 returnBuildPanelHome();
 const summary='WAVE '+survival.wave+' · '+clockText(roomTime)+' · '+metricFormat.format(survivalScore(survival,roomTime))+' PTS · '+survivalFragments(survival)+' NEXUS FRAGMENTS';
 showModal('SURVIVAL PAUSED',summary,'',[
  {glyph:menuIcon('play'),title:'RESUME RUN',action:resumeGame},
  {glyph:'◈',title:'ORBITAL BUILD',desc:'Status effects, combat stats and perks',action:showOrbitalBuild},
  {glyph:menuIcon('settings'),title:'SETTINGS',action:()=>showSettings('paused')},
  {glyph:'↻',title:'RESTART SURVIVAL',action:()=>confirmInGame('RESTART SURVIVAL?','Deploying a core replaces this Survival run.','CHOOSE CORE',()=>{
   saveSurvival();startSurvival();
  },()=>pauseSurvival())},
  {glyph:'⌂',title:'SAVE & LEAVE',action:()=>{
   if(saveSurvival())leaveSurvival();
   else confirmInGame('SAVE FAILED','Your browser couldn’t save. Leaving may erase this run.','LEAVE ANYWAY',leaveSurvival,()=>pauseSurvival(),'STAY IN RUN');
  }}
 ]);
 $('modal').classList.add('pause-menu');
}

function showSurvivalResult(result,record){
 const {score,time,wave,kills,level,combo,bosses}=result;
 survivalBoard(record?'NEW HIGH SCORE':'SIGNAL LOST','SURVIVAL',`
  <div class="endless-score"><b>${metricFormat.format(score)}</b> PTS</div>
  <div class="endless-results">
   ${[['Time',clockText(time)],['Wave',wave],['Kills',kills],['Best chain',combo],['Bosses',bosses],['Level',level]]
    .map(([label,value])=>`<div>${label}<b>${value}</b></div>`).join('')}
  </div>
  ${runReport()}
  <div class="survival-payout">${icon('fragments','✦')} +${result.fragments} NEXUS FRAGMENTS</div>
  <div class="endless-note">${core.name} · ${Math.floor(time)*10} time + ${survival.killScore} combat + ${survival.eventScore} events</div>
  <div class="endless-actions"><button id="retrySurvival" class="endless-play">PLAY AGAIN</button><button id="leaveSurvival">RECORDS</button></div>
  ${survivalSaved?'':'<p role="alert">Result saved in memory only. Browser storage is unavailable.</p>'}`,leaveSurvival);
 $('retrySurvival').onclick=()=>startSurvival();
 $('leaveSurvival').onclick=leaveSurvival;
}

function encounterLabel(event){
 const inside=dist(player,event)<=event.r;
 switch(event.kind){
  case 'rush':return 'FRENZY · 2× PTS';
  case 'relay':return (inside?'HOLD ':'RESCUE · HOLD ')+Math.ceil((event.goal??4)-event.held)+'s';
  case 'gauntlet':return 'METEOR HUNT · '+event.count+'/'+event.goal;
  case 'bounty':return 'BOUNTY · KILLS '+event.count+'/'+event.goal;
  case 'circuit':return 'SIGNAL RUN · '+event.count+'/'+event.goal;
  case 'storm':return 'STARFALL · DODGE';
  case 'ring':return inside?'STAY INSIDE':'RETURN IN '+Math.ceil(event.pulse)+'s';
  default:return eventNames[event.kind];
 }
}

function renderSurvivalHud(){
 const run=survival,event=run.event;
 const points=metricFormat.format(survivalScore(run,roomTime));
 const chain=roomTime<run.comboUntil&&run.combo>1?' · '+run.combo+' CHAIN':'';
 setHudText(hud.roomTitle,'WAVE '+run.wave+'  ·  '+clockText(roomTime));
 setHudText(hud.roomDetails,points+' PTS · '+kills+' KILLS'+chain);
 let text='Next wave in '+Math.ceil(waveSeconds*run.wave-roomTime)+'s';
 if(event)text=encounterLabel(event)+' · '+Math.ceil(event.left)+'s';
 if(!event&&run.notice?.until>roomTime)text=run.notice.text;
 if(!survivalSaved)text='Save unavailable';
 setHudText(hud.roomObjective,text);
 hud.roomObjective.classList.toggle('critical',!!event&&(event.left<5||event.kind==='ring'&&dist(player,event)>event.r));
 renderTaskMeter(event?event.left:roomTime%waveSeconds,event?event.duration:waveSeconds);
}

let displayedMarket=null,marketBuildSize=-1;
function renderFieldMarket(playing){
 const panel=$('fieldMarket'),event=survival?.event;
 if(!playing||!canTrade(event,player,ultimateCinematic)){
  if(!panel.hidden)panel.hidden=true;
  displayedMarket=null;
  return;
 }
 if(displayedMarket!==event.stock||marketBuildSize!==build.length){
  displayedMarket=event.stock;marketBuildSize=build.length;
  const perks=levelPerks();
  panel.replaceChildren();
  event.stock.forEach((item,i)=>{
   const perk=perks.find(o=>o.title===item.title);
   const button=document.createElement('button');
   button.type='button';
   button.setAttribute('aria-keyshortcuts',String(i+1));
   const name=item.repair?(player.vengeanceBloodConversion?'Shield 30%':'Repair 30%'):perk?.title.replace(/^[^:]+: /,'')||'Unavailable';
   const glyph=item.repair?icon('repair','✚'):perk?perkIcon(perk.glyph,perk.title):'';
   button.innerHTML=`<kbd>${i+1}</kbd>${glyph}<span>${name}</span><b></b>`;
   button.title=perk?.desc||name;
   button.dataset.capped=String(!item.repair&&(!perk||!perkAvailable(perk)));
   button.onclick=()=>buySurvivalItem(i);
   panel.append(button);
  });
  const reroll=document.createElement('button');
  reroll.type='button';
  reroll.className='field-reroll';
  reroll.title='Reroll unsold perks for free (R)';
  reroll.setAttribute('aria-label',reroll.title);
  reroll.setAttribute('aria-keyshortcuts','R');
  reroll.innerHTML='<kbd>R</kbd>↻';
  reroll.disabled=!event.stock.some(item=>!item.sold&&!item.repair)||!fieldMarketAlternatives(event.stock,perks).length;
  reroll.onclick=rerollSurvivalMarket;
  panel.append(reroll);
 }
 panel.hidden=false;
 for(let i=0;i<event.stock.length;i++){
  const item=event.stock[i],button=panel.children[i];
  const note=item.sold?'SOLD':button.dataset.capped==='true'?'MAX':item.repair&&!canBuyRepair()?'FULL':'';
  button.disabled=!!note||shards<item.cost;
  setHudText(button.lastElementChild,note||item.cost+' ◆');
 }
}


const narrative=createNarrativeSystem({
  dialog:$('storyDialog'),motionReduced:()=>reducedMotion.matches,
  getProgress:()=>saveData.storyProgress,
  saveProgress:()=>persist(),
  getPilot:record=>{
    // Legacy replays may only have a checkpoint to identify their pilot.
    const saved=saveData.campaignCheckpoint?.runState;
    const recorded=cores.find(c=>c.id===record?.id);
    const pilot=recorded||core||cores.find(c=>c.id===saved?.coreId);
    if(!pilot)return null;
    const tier=recorded?record.tier:evolutionTier(pilot.id,core?player:saved.player);
    return {...pilot,tier:Math.max(0,Math.min(4,Math.trunc(tier)||0))};
  },
  paintPilot:(canvas,pilot,time)=>paintEvolution(canvas,coreMedia,pilot.id,pilot.tier,time,reducedMotion.matches),
  paintShot:(canvas,scene,pilot,index,elapsed,portrait)=>{
    paintStoryShot(canvas,scene,pilot,index,elapsed,portrait,reducedMotion.matches,{
      fleet:fleetArt,media:coreMedia,sun:sunTexture
    });
  },
  onStart:()=>{
    // Retire the selector or archive immediately so it cannot show through the briefing.
    $('overlay').classList.remove('closing');
    $('overlay').classList.add('hidden');
    $('modal').replaceChildren();
    state='cutscene';
    last=performance.now();
  },
  onEnd:()=>{last=performance.now()},
  onSound:()=>sfx('ui'),
  onType:()=>sfx('text')
});
let roomDialogueShown=new Set();

function world(){return currentWorld===-1?tutorialWorld:(worlds[currentWorld]||worlds[0])}

function allWorldsCleared(){return worlds.every((w,i)=>(Number(saveData.bestRooms?.[i])||0)>=w.rooms)}

function hardModeUnlocked(){return saveData.hardModeUnlocked===true||allWorldsCleared()}

function hardModeActive(){return !survival&&currentWorld>=0&&!!saveData.hardModeByWorld?.[currentWorld]&&hardModeUnlocked()}

function setWorldHardMode(index,enabled){
  if(index<0||index>=worlds.length||!hardModeUnlocked())return;
  saveData.hardModeByWorld=saveData.hardModeByWorld||{};
  saveData.hardModeByWorld[index]=!!enabled;
  persist()
}

function nativeElementForCore(id){
  return elements.find(e=>e.name===({ember:'FIRE',frost:'FROST',nova:'AETHER',remielle:'LUMINE',nature:'NATURE',flash:'LIGHTNING','elemental':'PRISM',vengeance:'BLOOD',corvus:'SHADOW'}[id]||'AETHER'))||elements[2]
}

function randomCargoDock(exclude){
  let pt={x:W/2,y:H/2};
  for(let i=0;i<40;i++){
    pt={x:rand(95,W-95),y:rand(85,H-85)};
    if(!exclude||dist(pt,exclude)>=Math.min(390,Math.min(W,H)*.72))break;
  }
  return pt;
}

function createCargoRoute(delivered=0,total=3){
  const from=randomCargoDock(),to=randomCargoDock(from),swap=Math.random()<.5;
  return{from:swap?to:from,to:swap?from:to,fromLabel:swap?'B':'A',toLabel:swap?'A':'B',picked:false,delivered,total};
}

// Insert only between simulation frames. A kill can trigger a perk draft,
// so wait for that screen to close before starting the aftermath.
function playEncounterInsert(){
  let scene;
  if(survival){
    if(!survival.cinematics?.length)return;
    const contact=survival.cinematics.shift();
    // Older checkpoints can still have a post-kill cutscene queued.
    if(contact.defeated){runBanter.bossDefeated(player);return;}
    scene=survivalEncounter(currentWorld,contact);
  }else if(roomObjective?.recovered){
    const memo=corporateMemos.find(m=>m.id===roomObjective.recovered);
    delete roomObjective.recovered;
    if(!memo)return;
    scene=loreRecovery(memo);
  }else if(roomObjective?.arrival){
    scene=bossArrival(currentWorld,room,roomObjective.arrival);
    delete roomObjective.arrival;
  }else if(roomObjective?.signal?.arrival){
    const entry=signals.find(s=>s.id===roomObjective.signal.id);
    roomObjective.signal.arrival=false;
    scene=signalScene(entry,[entry.ambush]);
  }else return;
  const pausedAt=performance.now();
  movement.clear();
  narrative.play(scene,{force:true,markSeen:false,onComplete:()=>{
    resumeStatusClocks(enemies,blackHole,pausedAt,performance.now());
    state='playing';
    saveRunCheckpoint();
  }});
}


// The unresolved call lives on the same checkpoint as the fork. Restoring a
// fork after a purchase or response can never roll a second call or reward.
function signalScene(entry,lines,title=entry.title){
  return {id:'signal-'+entry.id,worldIndex:currentWorld,room,title,lines,signalId:entry.id,shot:entry.shot,
    accent:entry.color,cta:'CONTINUE →',presentation:'field'};
}

function answerSignal(fork){
  const call=fork.signal,entry=signals.find(s=>s.id===call.id);
  const lines=call.returning?entry.returnLines:entry.lines;
  const options=signalOptions(entry,call.returning);
  narrative.play(signalScene(entry,lines),{force:true,markSeen:false,onComplete:()=>{
    state='signal';
    const summary=call.returning?'Ship thirteen is calling from inside the Reliquary.':entry.brief;
    showModal('PRIVATE CHANNEL  /  '+(call.returning?'CALLBACK':'UNLISTED SIGNAL'),entry.title,summary,
      options.map((option,i)=>({
        title:option.title,desc:option.desc.replace('{step}',room+((room+1)%5===0?2:1)),
        color:['#83ffc5','#ffb461','#9abde1'][i],glyph:['✦','◈','↗'][i],
        action:()=>{
          if(state!=='signal'||player.routeFork!==fork)return;
          const chosen=decideSignal(player,call,i,room);
          if(!chosen)return;
          if(chosen.shards)addShards(chosen.shards);
          if(chosen.energy)addEnergy(chosen.energy);
          const log=saveData.storyProgress.signalLog??={};
          log[entry.id]={index:i,world:currentWorld,room,returning:!!call.returning};
          delete fork.signal;
          saveRunCheckpoint();
          narrative.play(signalScene(entry,[chosen.line]),{force:true,markSeen:false,onComplete:restoreRouteFork});
        }
      })));
    const modal=$('modal');
    modal.classList.add('signal-choice');
    modal.style.setProperty('--signal-color',entry.color);
    const film=document.createElement('canvas');
    film.className='signal-film';film.width=480;film.height=156;
    film.setAttribute('aria-hidden','true');
    modal.querySelector('.choice-summary').before(film);
    paintStoryShot(film,signalScene(entry,lines),core,lines.length-1,0,null,true);
    for(const [i,b] of modal.querySelectorAll('[data-i]').entries()){
      b.setAttribute('aria-keyshortcuts',String(i+1));
      b.querySelector('.orb').textContent='0'+(i+1);
    }
    modal.querySelector('[data-i]')?.focus({preventScroll:true});
  }});
}

function deploySignalPatrol(){
  const job=player.signalJob;
  delete player.signalJob;
  const entry=signals.find(s=>s.id===job.id);
  roomObjective.signal={id:job.id,hunt:job.hunt,left:job.roles.length,arrival:!job.hunt};
  const center=player.roomEntry;
  job.roles.forEach((role,i)=>{
    const spec=specialists.find(e=>e.role===role)||world().enemies.find(e=>e.role===role);
    const originX=center?.targetX??player.x,originY=center?.targetY??player.y;
    const pos={x:originX+(i?-1:1)*157,y:originY+(i?114:-114)};
    const enemy=spawnEnemy(pos,spec);
    if(!enemy)return;
    enemy.signalMark=entry.id;
    if(job.hunt)enemy.huntMark=true;
  });
}

function trackSignalKill(enemy){
  const hunt=roomObjective.signal;
  if(!hunt?.hunt||hunt.id!==enemy.signalMark||hunt.left<=0)return;
  hunt.left--;
  if(hunt.left>0)return;
  const options=levelPerks().filter(p=>p.rarity==='rare'&&perkAvailable(p));
  const [reward]=randomPerks(options,1);
  if(reward){
    grantPerk(build,reward);
    hunt.reward=reward.title;
  }else{
    addShards(100);
    hunt.reward='100 VOID SHARDS';
  }
  patrolReaction(enemy,hunt.reward);
  sfx('level');
}


function saveRunCheckpoint(){
  if(survival)return saveSurvival();
  if(currentWorld<0||!player||!core)return;
  saveData.campaignCheckpoint={
    world:currentWorld,
    room:Math.max(1,Math.min(world().rooms,room||1)),
    cleared:cleared||0,
    updatedAt:Date.now(),
    runState:{
      coreId:core.id,
      player:JSON.parse(JSON.stringify(player)),
      build:JSON.parse(JSON.stringify(build||[])),
      level,
      xp,
      xpNext,
      shards,
      energy,
      kills,
      ultLevel,
      shopVisits,
      stageXpEarned,
      stageXpCap,
      roomPlan:JSON.parse(JSON.stringify(roomPlan||[])),
      worldState:{
        width:W,
        height:H,
        camera:{...camera},
        roomTime,
        spawnTimer,
        roomKills,
        roomType,
        roomObjective:JSON.parse(JSON.stringify(roomObjective||{})),
        blackHole:blackHole?(()=>{
          const savedHole=JSON.parse(JSON.stringify(blackHole));
          for(const key of ['hp','maxHp','fire','gravityTick'])if(savedHole[key]===null&&blackHole[key]===Infinity)savedHole[key]=Infinity;
          return savedHole
        })():null,
        enemies:JSON.parse(JSON.stringify(enemies||[])),
        // Only gameplay fields need to survive a resume. Store references as
        // indices so a charged Forge and a spear hit the actual restored enemy.
        fields:skillFx.filter(f=>f.life>0&&(f.ascended||['aetherWell','aetherUltWell','aetherBlackSun','aetherStasis'].includes(f.type))).map(f=>({
          ...f,target:undefined,targetIndex:f.target===blackHole&&blackHole?-2:enemies.indexOf(f.target),
          capturedEnemies:f.capturedEnemies?[...f.capturedEnemies].map(e=>e?.id??e):undefined
        })),
        crystals:featherTraps.filter(f=>f.life>0&&!f.hit).map(f=>({...f,targetRef:null})),
        natureDrones:JSON.parse(JSON.stringify(natureDrones||[])),
        elementalSummons:activePrismSummons(elementalSummons,core.id,ultLevel),
        enemyShots:JSON.parse(JSON.stringify(enemyShots||[])),
        bullets:JSON.parse(JSON.stringify(bullets||[])),
        lasers:JSON.parse(JSON.stringify(lasers||[])),
        xpDrops:JSON.parse(JSON.stringify(xpDrops||[])),
        portals:player.routeFork?[]:JSON.parse(JSON.stringify(portals||[])),
        environmentHazards:JSON.parse(JSON.stringify(environmentHazards||[])),
        defenseShip:defenseShip?JSON.parse(JSON.stringify(defenseShip)):null,
        cargoRoute:cargoRoute?JSON.parse(JSON.stringify(cargoRoute)):null,
        escortRoute:escortRoute?JSON.parse(JSON.stringify(escortRoute)):null,
        objectiveNodes:JSON.parse(JSON.stringify(objectiveNodes||[])),
        keyNodes:JSON.parse(JSON.stringify(keyNodes||[])),
        keyMaze:keyMaze?JSON.parse(JSON.stringify(keyMaze)):null,
        challengeModifier:challengeModifier?JSON.parse(JSON.stringify(challengeModifier)):null,
        hazardSpawnTimer,
        hazardHitCooldown,
        objectiveClearing,
        collapseTimer,
        collapseAge,
        roomTypeName:roomType,
        checkpointState:state
      }
    }
  };
  saveData.lastWorld=currentWorld;
  persist();
}

function restoreRunPlayer(snapshot,perks){
  player=Object.assign(newPlayer(),snapshot);
  player.relicState={...snapshot.relicState};
  syncCoreRelics(player,perks);
  player.core=core;
  restoreCoreArmor(player,core);
  player.element=element;
  applyVoidWeaponStats(player,getVoidWeaponBonuses(saveData,core.id),{restoring:true});
}


// A campaign drop is already owned when its box appears. The saved
// queue records unshown notices, never rolls that still need granting.
let fieldDelivery = null;

function startFieldDelivery(){
  if(survival || currentWorld < 0 || ![5,10,15,20].includes(room))return;
  const grant = resolveVoidWeaponMilestoneReward(saveData,currentWorld,room);
  if(!grant.awarded)return;
  saveData=grant.saveData;
  persist();
  const x=blackHole?.x ?? W/2, y=blackHole?.y ?? H/2;
  fieldDelivery={pilot:player,reward:grant.reward,age:0,x:x/W,y:y/H};
}

function showRegistryNotice(){
  const notice={title:'Companion slot unlocked',caption:'Equip one in Core Loadout',id:'solace',color:deliveryTints.companion};
  fieldDelivery={pilot:player,age:.55,notice};
  const status=$('deliveryStatus');
  if(status)status.textContent=notice.title+' · '+notice.caption;
}

function updateFieldDelivery(dt){
  if(!player || currentWorld<0 || survival)return;
  if(!['playing','collapse','portal'].includes(state))return;
  if(fieldDelivery?.pilot!==player)fieldDelivery=null;
  if(!fieldDelivery){
    // Resume an interrupted reveal, including saves from the old modal.
    const pending=saveData.pendingVoidWeaponRewards?.[0];
    if(!pending || state!=='playing' || player.roomEntry)return;
    fieldDelivery={pilot:player,reward:pending,age:0,x:player.x/W,y:player.y/H};
  }
  const drop=fieldDelivery;
  drop.age+=dt;
  if(!drop.notice && drop.age>=.55){
    const {reward}=drop;
    const item=deliveryItem(reward);
    const extra=reward.convertedFragments;
    const title=item ? item.name : '+'+reward.amount+' Nexus Fragments';
    const caption=extra ? 'Converted to '+extra+' Nexus Fragments' :
      item ? item.rarity+' '+(reward.type==='companion'?'companion':'weapon') : 'Mystery Delivery';
    drop.notice={title,caption,id:item?.id||'fragments',color:deliveryColor(reward)};
    const status=$('deliveryStatus');
    if(status)status.textContent=caption+' · '+title;
    saveData.pendingVoidWeaponRewards=saveData.pendingVoidWeaponRewards.filter(r=>r.claimKey!==reward.claimKey);
    persist();
    sfx(item?'supply_'+item.rarity:'purchase');
  }
  if(drop.age>3.4)fieldDelivery=null;
}

function drawFieldDelivery(){
  const drop=fieldDelivery;
  if(!drop || drop.pilot!==player || survival || currentWorld<0 ||
     !['playing','collapse','portal'].includes(state))return;
  const age=drop.age, quiet=reducedMotion.matches;
  const color=drop.notice?.color||deliveryColor(drop.reward);
  ctx.save();
  ctx.shadowBlur=0;
  ctx.imageSmoothingEnabled=false;
  if(drop.reward && age<1.35 && state==='collapse'){
    // Land beside the collapse so the boss label stays clear.
    const below=drop.y<.68;
    const x=Math.max(54,Math.min(W-54,drop.x*W));
    const y=Math.max(92,Math.min(H-68,drop.y*H+(below?76:-110)));
    const open=Math.max(0,(age-.55)/.8);
    const lift=quiet?0:Math.max(0,1-age/.42)**2*72;
    const travel=quiet?0:open*open;
    const cx=x+(player.x-x)*travel;
    const cy=y+(player.y-y)*travel-lift+(quiet?0:Math.sin(open*Math.PI)*(below?46:-46));
    ctx.globalAlpha=Math.min(1,(1-open)*4);
    if(!quiet){
      ctx.fillStyle=color;
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6+age*.8,r=28+open*51;
        ctx.fillRect(cx+Math.cos(angle)*r,cy+Math.sin(angle)*r,3,3);
      }
    }
    drawIcon(ctx,drop.notice?.id||'chest',cx,cy,open?44-18*travel:51);
  }
  if(drop.notice){
    const {id,title,caption}=drop.notice;
    const width=Math.min(330,W-32);
    const top=W<760?Math.min(H*.27,142):H*.10;
    ctx.translate(Math.round((W-width)/2),Math.round(top));
    ctx.globalAlpha=quiet?1:Math.min(1,(3.4-age)*3,(age-.55)*9);
    ctx.fillStyle='#050d20ed';
    ctx.fillRect(0,0,width,56);
    ctx.fillStyle=color;
    ctx.fillRect(0,0,3,56);
    ctx.fillRect(3,0,42,1);
    drawIcon(ctx,id,32,28,35);
    ctx.textAlign='left';
    ctx.font='bold 11px monospace';
    ctx.fillText(caption.toUpperCase(),59,20,width-70);
    ctx.font='bold 16px monospace';
    ctx.fillStyle='#fff';
    ctx.fillText(title,59,41,width-70);
  }
  ctx.restore();
}


function resetRunInterface(){
  returnBuildPanelHome();
  clearToast();
  setCombatStatsOpen(false);
  for(const button of [hud.skillHud,hud.ultimateHud,hud.dashHud]){
    clearTimeout(unavailableTimers.get(button));
    unavailableTimers.delete(button);
    button.classList.remove('unavailable');
  }
  renderFieldMarket(false);
  $('fieldMarket').replaceChildren();
  hudState=undefined;
  pausedFrom='playing';
  pausedPageNodes=null;
  pausedOverlayVisible=false;
  pausedModalClassName='';
  pendingCoreSkill=false;
}

function start(resumeSavedRun=false){
  resetRunInterface();
  movement.clear(true);
  endUltimateCinematic();
  roomTransition=portalTransition=null;
  selectedPortal=hoveredPortal=null;
  station=null;
  collapseTimer=collapseAge=0;
  // Release the world-selection preview as soon as gameplay starts; previews are procedural canvas effects, not reusable run assets.
  hoveredWorldPreview=null;
  environmentHazards=[];
  hazardSpawnTimer=3.5;
  hazardHitCooldown=0;
  escortRoute=null;
  objectiveNodes=[];
  keyNodes=[];
  keyMaze=null;
  challengeModifier=null;
  featherTraps=[];
  roomDialogueShown=new Set();
  const checkpoint=!survival&&resumeSavedRun&&saveData.campaignCheckpoint&&Number(saveData.campaignCheckpoint.world)===currentWorld?saveData.campaignCheckpoint:null;
  if(!survival&&currentWorld>=0&&!resumeSavedRun){
    saveData.campaignCheckpoint=null;
    saveData.totalRuns=(saveData.totalRuns||0)+1;
    persist();
  }
  // Summons can cross room boundaries, but never a new run or a different save.
  elementalSummons=[];
  natureDrones=[];
  player=newPlayer();
  resetCompanionCombatRuntime();
  bullets=[];
  lasers=[];
  lightningArcs=[];
  enemyShots=[];
  enemies=[];
  particles=[];
  damageTexts=[];
  xpDrops=[];
  portals=[];
  blackHole=null;
  room=checkpoint?Math.max(1,Math.min(world().rooms,Number(checkpoint.room)||1)):1;
  cleared=checkpoint?Math.max(0,Number(checkpoint.cleared)||room-1):0;
  kills=0;
  energy=0;
  shards=0;
  level=1;
  xp=0;
  xpNext=30;
  levelUpsPending=0;
  coreEvolutionQueue=[];
  pendingPortalReveal=false;
  pendingWorldComplete=false;
  stageXpEarned=0;
  stageXpCap=24;
  dash=0;
  dashCooldown=0;
  dashTrails=[];
  shopVisits=0;
  ultFx=[];
  skillMissiles=[];
  skillFx=[];
  ultLevel=0;
  build=[];
  core=null;
  element=null;
  roomPlan=survival?['','endless']:checkpoint?.runState?.roomPlan?.length?checkpoint.runState.roomPlan:makeRoomPlan();
  if(currentWorld===-1){
    beginDrill(trainingSession.index);
    hideModal();
    last=performance.now();
    return;
  }
  const saved=checkpoint?.runState;
  if(saved&&saved.coreId&&Array.isArray(saved.build)&&saved.player&&typeof saved.player==='object'){
    const savedCore=cores.find(item=>item.id===saved.coreId);
    if(savedCore){
      core=savedCore;
      element=nativeElementForCore(savedCore.id);
      restoreRunPlayer(saved.player,saved.build);
      build=saved.build;
      level=Math.max(1,Number(saved.level)||1);
      xp=Math.max(0,Number(saved.xp)||0);
      xpNext=Math.max(30,Number(saved.xpNext)||30);
      shards=Math.max(0,Number(saved.shards)||0);
      energy=Math.max(0,Number(saved.energy)||0);
      kills=Math.max(0,Number(saved.kills)||0);
      ultLevel=Math.max(0,Number(saved.ultLevel)||0);
      shopVisits=Math.max(0,Number(saved.shopVisits)||0);
      stageXpEarned=Math.max(0,Number(saved.stageXpEarned)||0);
      stageXpCap=Math.max(1,Number(saved.stageXpCap)||24);
    }
  }
  enterRoom();
  if(survival){
    player.roomEntry=null;
    player.x=W/2;
    player.y=H/2;
    spawnTimer=.3;
    $('phase').textContent='SURVIVAL';
    if(!resumeSavedRun)showCoreSelection();
    return;
  }
  if(saved&&core){
    // enterRoom initializes a fresh encounter and clears temporary effects, so reapply the exact saved player state afterward.
    restoreRunPlayer(saved.player,saved.build);
    const ws=saved.worldState;
    if(ws&&typeof ws==='object'){
      roomTime=Number(ws.roomTime)||0;
      spawnTimer=Number(ws.spawnTimer)||.8;
      roomKills=Number(ws.roomKills)||0;
      roomType=ws.roomType||roomType;
      roomObjective=ws.roomObjective||roomObjective;
      // Older beacon checkpoints stored the default room timer, not a per-beacon duration.
      if(roomType==='multiObjective')roomObjective.duration=campaignRules(roomType,room,currentWorld).duration;
      blackHole=ws.blackHole?JSON.parse(JSON.stringify(ws.blackHole)):blackHole;
      if(blackHole?.inactive){
        if(blackHole.hp==null)blackHole.hp=Infinity;
        if(blackHole.maxHp==null)blackHole.maxHp=Infinity;
        if(blackHole.fire==null)blackHole.fire=Infinity;
        if(blackHole.gravityTick==null)blackHole.gravityTick=Infinity;
      }
      enemies=Array.isArray(ws.enemies)?JSON.parse(JSON.stringify(ws.enemies)):[];
      enemies=restoreFleet(enemies,blackHole);
      for(const enemy of enemies)enemy.armor??=enemyArmor(enemy);
      if(blackHole&&!blackHole.inactive)blackHole.armor??=singularityArmor(blackHole);
      if(Array.isArray(ws.fields))skillFx=ws.fields.map(f=>({
        ...f,target:f.targetIndex===-2?blackHole:enemies[f.targetIndex],
        capturedEnemies:f.type==='aetherBlackSun'?new Set(f.capturedEnemies||[]):undefined
      }));
      if(Array.isArray(ws.crystals))featherTraps=structuredClone(ws.crystals);
      camera.x=Number.isFinite(ws.camera?.x)?ws.camera.x:0;
      camera.y=Number.isFinite(ws.camera?.y)?ws.camera.y:0;
      natureDrones=Array.isArray(ws.natureDrones)?JSON.parse(JSON.stringify(ws.natureDrones)):[];
      player.natureDrones=natureDrones;
      elementalSummons=activePrismSummons(ws.elementalSummons,core.id,ultLevel);
      enemyShots=Array.isArray(ws.enemyShots)?JSON.parse(JSON.stringify(ws.enemyShots)):[];
      bullets=Array.isArray(ws.bullets)?JSON.parse(JSON.stringify(ws.bullets)):[];
      lasers=Array.isArray(ws.lasers)?JSON.parse(JSON.stringify(ws.lasers)):[];
      xpDrops=Array.isArray(ws.xpDrops)?JSON.parse(JSON.stringify(ws.xpDrops)):[];
      portals=Array.isArray(ws.portals)?JSON.parse(JSON.stringify(ws.portals)):[];
      environmentHazards=Array.isArray(ws.environmentHazards)?JSON.parse(JSON.stringify(ws.environmentHazards)):[];
      defenseShip=ws.defenseShip?JSON.parse(JSON.stringify(ws.defenseShip)):null;
      cargoRoute=ws.cargoRoute?JSON.parse(JSON.stringify(ws.cargoRoute)):null;
      escortRoute=ws.escortRoute?JSON.parse(JSON.stringify(ws.escortRoute)):null;
      objectiveNodes=Array.isArray(ws.objectiveNodes)?JSON.parse(JSON.stringify(ws.objectiveNodes)):[];
      keyNodes=Array.isArray(ws.keyNodes)?JSON.parse(JSON.stringify(ws.keyNodes)):[];
      keyMaze=ws.keyMaze?JSON.parse(JSON.stringify(ws.keyMaze)):null;
      if(keyMaze)keyMaze.keys=keyNodes;
      // Pre-scaling saves lack dimensions. A centered maze preserves both extents.
      if(ws.width&&ws.height)reflowRoom(ws.width,ws.height);
      else if(keyMaze)reflowRoom(keyMaze.ox*2+keyMaze.cols*keyMaze.cell,keyMaze.oy*2+keyMaze.rows*keyMaze.cell);
      challengeModifier=ws.challengeModifier?JSON.parse(JSON.stringify(ws.challengeModifier)):null;
      hazardSpawnTimer=Number(ws.hazardSpawnTimer)||3.5;
      hazardHitCooldown=Number(ws.hazardHitCooldown)||0;
      // A campaign-menu save is taken from a paused active room. Never resume into a stale room-clear/collapse state.
      objectiveClearing=!!ws.objectiveClearing;
      collapseTimer=Number(ws.collapseTimer)||0;
      collapseAge=Number(ws.collapseAge)||0;
      pendingPortalReveal=!!ws.pendingPortalReveal;
      pendingWorldComplete=!!ws.pendingWorldComplete;
    }
    restoreAscension();
    if(player.routeFork&&!coreEvolutionQueue.length){restoreRouteFork();return;}
    state='playing';
    hideModal();
    updateUI();
    last=performance.now();
    if(coreEvolutionQueue.length)showCoreEvolution();
    notify('RUN RESUMED');
  }
  else showCoreSelection();
}


function makeRoomPlan(){
  if(currentWorld===-1)return Array(trainingSession.total+1).fill('training');
  const plan=Array(world().rooms+1).fill(null);
  plan[1]='singularity';
  for(const n of [5,10,15])plan[n]='miniboss';
  plan[world().rooms]='finalboss';
  return plan;
}

function restorePhaseFlowStats(){
  if(!player)return;
  if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)player.fireRate=player.phaseFlowBaseRate;
  player.phaseFlowCritBonus=0;
  player.phaseFlowBaseCrit=null;
  player.phaseFlowBaseRate=null;
  player.phaseFlowBaseSpeed=null;
  player.skillShield=0;
  player.skillShieldHp=0;
  player.skillShieldMax=0;
}

function clearAuralisRoomEffects(){
  if(core?.id!=='remielle'||!player)return;
  restorePhaseFlowStats();
  player.skillActive=0;
  player.phaseFlowTick=0;
  skillFx=skillFx.filter(fx=>fx.type!=='lightLance');
  updateUI();
}

function roomTypeName(){
  return ({
    singularity:'SINGULARITY HUNT',
    miniboss:'MINIBOSS',
    finalboss:'FINAL BOSS',
    horde:'HOSTILE SWARM',
    defense:'SHIP DEFENSE',
    cargo:'CARGO RUN',
    survival:'LAST STAND',
    ambush:'AMBUSH',
    escort:'SHIP ESCORT',
    multiObjective:'BEACON CONTROL',
    lockdown:'KEY HUNT',
    challenge:'ELITE CONTRACT',
    storm:'STARFALL',
    ring:'CONTAINMENT'
  })[roomType]||'COMBAT'
}

function clearFlashRoomEffects(){
  if(player){player.flashFieldTimer=0;player.flashFieldTick=0;player.flashLinkTimer=0;player.flashLinkTargets=[];}
  for(const e of enemies){e.flashLinkedUntil=0;e.flashLinkGroup=[];e.stunned=0;}
  lightningArcs=[];
  skillFx=skillFx.filter(fx=>fx.type!=='flashLinkPulse');
}

function clearNatureRoomEffects(){
  skillFx=skillFx.filter(fx=>!['natureVine','natureRay','vineLeaf','vineImpact','natureHeal','natureMuzzle','natureDroneVine','natureOverdrive','natureOverdrivePulse'].includes(fx.type));
  bullets=bullets.filter(b=>!b.natureDroneShot&&!b.natureDroneVine);
  damageTexts=damageTexts.filter(d=>!String(d.text||'').includes('HP'));
}

function completeObjectiveRoom(){
  if(state!=='playing'||objectiveClearing)return;
  if(roomType==='challenge'&&challengeModifier){
    addShards(challengeModifier.bonusShards);
    notify(`CONTRACT CLEARED · +${challengeModifier.bonusShards} BONUS VOID SHARDS`);
  }
  objectiveClearing=true;
  clearFxType=roomType;
  clearAuralisRoomEffects();
  clearFlashRoomEffects();
  clearNatureRoomEffects();
  state='collapse';
  sfx('clear');
  collapseTimer=1.15;
  collapseAge=0;
  pendingPortalReveal=false;
  enemies=[];
  enemyShots=[];
  bullets=[];
  lasers=[];
  addEnergy(15);
  blackHole={x:W/2,y:H/2,r:8,baseR:8,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,isObjectiveClear:true,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};
  notify('OBJECTIVE COMPLETE · +15 ENERGY');
  for(let i=0;i<32;i++)burst(W/2+rand(-50,50),H/2+rand(-40,40),pick(['#72f6ff','#83ffc5','#ffe38a']),2)
}

function failDefense(){
  if(state==='dead')return;
  state='dead';
  sfx('defeat');
  saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);
  persist();
  showModal('ESCORT DESTROYED','SHIP LOST',roomType==='escort'?'Protect the ship until it reaches the last waypoint.':'Protect the ship until time runs out.',[{glyph:'↻',title:'NEW RUN',desc:'Choose a core and start over.',action:()=>{run++;start()}}])
}

function clearRoomProjectiles(){
  bullets.length=0;
  lasers.length=0;
  enemyShots.length=0;
  skillMissiles.length=0;
  lightningArcs.length=0;
  particles.length=0;
  damageTexts.length=0;
  skillFx=[];
  ultFx=[];
  featherTraps=[];
}

function enterRoom(){
  camera.x=camera.y=0;
  movement.clear();
  combatVisuals.reset();
  signatures.reset();
  // Fly into the next room from the chosen lane.
  if(player){
    const entry=player.portalEntryEdge?{edge:player.portalEntryEdge}:randomCoreEdge(),pad=(player.r||12)+10;
    player.portalEntryEdge=null;
    player.roomEntry={
      elapsed:0,
      duration:.72,
      startX:entry.edge==='left'?-pad:entry.edge==='right'?W+pad:entry.edge==='top'?W/2:entry.edge==='bottom'?W/2:entry.x,
      startY:entry.edge==='top'?-pad:entry.edge==='bottom'?H+pad:entry.edge==='left'||entry.edge==='right'?H/2:entry.y,
      targetX:W/2,
      targetY:H/2
    };
    player.x=player.roomEntry.startX;
    player.y=player.roomEntry.startY;
  }
  // Room transitions must always release Aether's Black Sun auto-attack lock from the previous room.
  shootCd=0;
  if(player){player.voidWeaponOnPrimaryAttack=null;player.aetherBeamQueue=[];}
  let recovered;
  if(currentWorld>=0&&room===10){
    const evidence=corporateMemos.find(entry=>entry.worldIndex===currentWorld&&entry.unlockRoom===10);
    if(evidence&&!saveData.storyProgress.recoveredFiles.includes(evidence.id)){
      saveData.storyProgress.recoveredFiles.push(evidence.id);
      persist();
      recovered=evidence.id;
    }
  }
  companionCombatState.projectiles=[];
  roomCombatStats={damageDealt:0,healingReceived:0,damageReceived:0,companionDamageDealt:0,companionHealing:0,companionShieldAbsorbed:0,companionDamagePrevented:0,companionExecutions:0,companionBarrierGranted:0};
  combatStatsDirty=true;
  clearRoomProjectiles();
  clearFlashRoomEffects();
  clearAuralisRoomEffects();
  clearNatureRoomEffects();
  featherTraps=[];
  remielleFeathersSpawnedThisRoom=0;
  skillFx=[];
  ultFx=[];
  if(player){
    if(player.frostBaseFireRate!=null){player.fireRate=player.frostBaseFireRate;delete player.frostBaseFireRate;player.frostEmpowerTimer=0;}
    if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)restorePhaseFlowStats();
    if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}
    player.natureUltBuffTimer=0;
    player.natureOverdrive=0;
    player.natureUltDamageMult=1;
    player.natureUltRateMult=1;
    player.natureUltHealMult=1;
    player.frostStormTimer=0;
    player.frostStormTick=0;
    player.frostStormPower=1;
    player.flashFieldTimer=0;
    player.flashFieldTick=0;
    player.flashFieldPower=1;
    player.voidflareDotTimer=0;
    player.voidflareDotDps=0;
    player.voidflareDotTick=0;
    player.ultHaste=0;
    if(core?.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){
      player.maxHp+=player.bloodlettingMaxHpPenalty;
      player.bloodlettingMaxHpPenalty=0;
      player.bloodlettingTimer=0;
      player.hp=Math.min(player.hp,player.maxHp);
    }
    player.vengeanceUltTimer=0;
    player.vengeanceShieldHp=0;
    player.vengeanceShieldCap=0;
    player.vengeanceShieldDuration=0;
    player.skillActive=0;
    if(core?.id==='corvus'){
      player.sovereign=player.veilWindow=player.counterFlash=player.siphonTime=player.reapCooldown=player.wingTime=player.murderTime=0;
      player.swingHeals=[];
      player.drainReady=1;
      player.nextDrainFx=0;
    }
    player.skillShield=0;
    player.skillShieldHp=0;
    player.skillShieldMax=0;
    player.inv=0;
    player.bound=0;
    player.frozen=0;
    player.slow=0;
    player.burn=0;
    player.burnDps=0;
    player.burnTick=0;
    player.natureBind=0;
    player.natureOverdriveBind=0;
    player.flashFieldTimer=0;
    player.flashLinkTimer=0;
    player.flashLinkTargets=[];
  }
  stageXpEarned=0;
  stageXpCap=Math.max(36,Math.round(xpRequired(level)*1.25));
  portals=[];
  clearRoomProjectiles();
  enemies=[];
  roomTime=0;
  spawnTimer=.8;
  objectiveClearing=false,pendingCoreSkill=false,clearFxType='singularity';
  roomKills=0;
  defenseShip=null;
  cargoRoute=null;
  escortRoute=null;
  objectiveNodes=[];
  keyNodes=[];
  challengeModifier=null;
  const miniBossRoom=currentWorld!==-1&&[5,10,15].includes(room),finalBossRoom=currentWorld!==-1&&room===20;
  roomType=miniBossRoom?'miniboss':finalBossRoom?'finalboss':(roomPlan[room]||'singularity');
  const coreActive=['singularity','miniboss','finalboss'].includes(roomType);
  const rules=campaignRules(roomType,room,currentWorld);
  roomObjective={type:roomType,kills:0,target:rules.target,duration:rules.duration,progress:0,bonus:0};
  if(['storm','ring'].includes(roomType)){
    roomObjective.hazard={
      ...encounterRules(roomType,1+rules.tier*3),
      x:W/2,
      y:H/2,
      duration:rules.duration,
      left:rules.duration
    };
  }
  const lateStageCoreFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const coreHp=Math.round((finalBossRoom?1850+currentWorld*420:135+room*17)*(1+(level-1)*.078)*(1+currentWorld*.18+Math.pow(currentWorld,2)*.012)*(1+room*.022+Math.pow(room,1.2)*.003+Math.pow(room/20,2)*.08)*(currentWorld===-1?1:finalBossRoom?2.4:miniBossRoom?2.0:(2.5+currentWorld*.75)*(room>=10?1.35:1))*lateStageCoreFactor);
  if(coreActive){
    const progression=1+Math.max(0,level-1)*.035+Math.max(0,cleared)*.012;
    blackHole={
      x:rand(170,W-170),
      y:rand(120,H-120),
      r:finalBossRoom?43:19,
      baseR:finalBossRoom?43:19,
      hp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),
      maxHp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),
      spin:0,
      elite:finalBossRoom||miniBossRoom,
      isFinalBoss:finalBossRoom,
      attackTint:world().accent,
      fire:finalBossRoom?.95:miniBossRoom?1.15:1.6,
      gravityTick:finalBossRoom?.9:1.2,
      age:0,
      kills:0,
      dangerRadius:finalBossRoom?220:miniBossRoom?190:172,
      shieldHp:0,
      shieldMax:0,
      shieldRecasts:0,
      shieldCooldown:rand(10,14),
      singularityShieldTimer:rand(8,12),
      singularityShieldActive:0,
      halfHpMinionsSpawned:false,
      minionTimer:2.8,
      bossPhase:1,
      breakVulnerable:0,
      breakRecover:0,
      breakMaxHp:Math.round(coreHp*(.18+currentWorld*.025)),
      breakHp:Math.round(coreHp*(.18+currentWorld*.025)),
      debuffTimer:5,
      variant:(room===5?0:room===10?1:2)
    };
    blackHole.armor=singularityArmor(blackHole);
  }else{
    blackHole={x:-1000,y:-1000,r:1,baseR:1,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};
  }
  if(blackHole?.isFinalBoss&&player.ascension>=15){
    blackHole.hp=blackHole.maxHp=Math.round(blackHole.maxHp*(player.ascension>=20?1.15:1.08));
  }
  if(hardModeActive()&&blackHole&&!blackHole.inactive&&Number.isFinite(blackHole.hp)){
    blackHole.hp=Math.round(blackHole.hp*1.65);
    blackHole.maxHp=blackHole.hp;
    blackHole.dangerRadius*=1.12;
    blackHole.fire=Math.max(.55,(blackHole.fire||1)*.82);
    blackHole.gravityTick=Math.max(.55,(blackHole.gravityTick||1)*.82);
  }
  if(roomType==='defense'||roomType==='escort')defenseShip={x:W*.5,y:H*.5,r:22,hp:currentWorld===-1?900:roomType==='escort'?560:420,maxHp:currentWorld===-1?900:roomType==='escort'?560:420};
  if(hardModeActive()&&defenseShip){defenseShip.hp=Math.round(defenseShip.hp*1.35);defenseShip.maxHp=defenseShip.hp;}
  if(roomType==='escort'){
    escortRoute={points:[{x:W*.18,y:H*.25},{x:W*.82,y:H*.25},{x:W*.82,y:H*.75},{x:W*.18,y:H*.75},{x:W*.5,y:H*.5}],index:0,speed:Math.max(34,Math.min(W,H)*.13)};
    roomObjective.duration=currentWorld===-1?22:42;
  }
  if(roomType==='cargo')cargoRoute=createCargoRoute(0,rules.deliveries);
  if(roomType==='multiObjective'){
    objectiveNodes=Array.from({length:roomObjective.target},(_,i)=>({x:W*(.22+i*.28),y:H*(i===1?.72:.30),r:25,progress:0,captured:false,label:['A','B','C'][i],color:['#72f6ff','#ffe38a','#c29aff'][i]}));
  }
  if(roomType==='lockdown'){keyMaze=createKeyMaze();keyNodes=keyMaze.keys;roomObjective.target=3;}
  if(roomType==='challenge'){
    challengeModifier=rules.modifier;
    roomObjective.bonus=challengeModifier.bonusShards;
  }
  player.x=W/2;
  player.y=H/2;
  if(player.roomEntry){player.x=player.roomEntry.startX;player.y=player.roomEntry.startY;}
  if(roomType==='lockdown'&&keyMaze){
    if(player.roomEntry){
      player.roomEntry.targetX=keyMaze.start.x;
      player.roomEntry.targetY=keyMaze.start.y;
    }else{player.x=keyMaze.start.x;player.y=keyMaze.start.y;}
  }
  if(finalBossRoom&&currentWorld===terminus.id)positionHollowSun(blackHole,W,H,player.roomEntry);
  player.inv=1.5;
  if(miniBossRoom)spawnMiniBoss();
  if(!survival&&currentWorld>=0&&player.signalJob?.step===room)deploySignalPatrol();
  // The first playable frame follows the entrance fade. Queue the insert
  // with the objective so a checkpoint can resume on either side of it.
  if(miniBossRoom||finalBossRoom)roomObjective.arrival=finalBossRoom?world().boss:campaignBossName(room);
  if(recovered)roomObjective.recovered=recovered;
  if(miniBossRoom||finalBossRoom)sfx('boss_incoming');
  if(finalBossRoom)notify(`FINAL BOSS · ${world().boss}`);
  else if(miniBossRoom)notify('DEFEAT THE MINIBOSS AND DESTROY THE SINGULARITY');
  else if(roomType==='singularity')notify('DESTROY THE SINGULARITY');
  else if(roomType==='horde'||roomType==='ambush')notify(`${roomTypeName()} · DEFEAT ${roomObjective.target} ENEMIES`);
  else if(roomType==='defense')notify(`DEFEND THE SHIP FOR ${roomObjective.duration}s`);
  else if(roomType==='cargo')notify(`DELIVER ${cargoRoute.total} SHIPMENTS`);
  else if(roomObjective.hazard)notify(roomTypeName()+' · '+roomObjective.duration+'s');
  else if(roomType==='survival')notify(`SURVIVE FOR ${roomObjective.duration}s`);
  else if(roomType==='escort')notify(`ESCORT THE SHIP TO ALL ${escortRoute.points.length} WAYPOINTS`);
  else if(roomType==='multiObjective')notify(`CAPTURE ${roomObjective.target} BEACONS · ${roomObjective.duration}s EACH`);
  else if(roomType==='lockdown')notify('FIND 3 KEYS');
  else if(roomType==='challenge')notify(`ELITE CONTRACT · ${challengeModifier.name} · DEFEAT ${roomObjective.target} ENEMIES · +${challengeModifier.bonusShards} VOID SHARDS`);
  $('phase').textContent=`S${currentWorld+1} · RUN ${String(run).padStart(2,'0')} · ${String(room).padStart(2,'0')}/${world().rooms}`;
}

function createKeyMaze(){
  const cols=15,rows=9,cell=mazeCellSize(W,H,cols,rows),ox=Math.round((W-cols*cell)/2),oy=Math.round((H-rows*cell)/2);
  const grid=Array.from({length:rows},()=>Array(cols).fill(1)),stack=[[1,1]];
  grid[1][1]=0;
  while(stack.length){
    const [x,y]=stack[stack.length-1],dirs=[[0,-2],[2,0],[0,2],[-2,0]].sort(()=>Math.random()-.5),next=dirs.map(([dx,dy])=>[x+dx,y+dy,dx,dy]).find(([nx,ny])=>nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===1);
    if(!next){stack.pop();continue;}
    const [nx,ny,dx,dy]=next;
    grid[y+dy/2][x+dx/2]=0;
    grid[ny][nx]=0;
    stack.push([nx,ny]);
  }
  const walls=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x])walls.push({x:ox+x*cell,y:oy+y*cell,w:cell,h:cell});
  const start={x:ox+cell*1.5,y:oy+cell*1.5};
  const queue=[[1,1,0]],seen=new Set(['1,1']),reachable=[];
  while(queue.length){
    const [x,y,d]=queue.shift();
    if(grid[y]?.[x]===0)reachable.push({x,y,d});
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
      const nx=x+dx,ny=y+dy,k=nx+','+ny;
      if(nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===0&&!seen.has(k)){seen.add(k);queue.push([nx,ny,d+1]);}
    }
  }
  reachable.sort((a,b)=>b.d-a.d);
  const picks=[reachable[Math.floor(reachable.length*.18)],reachable[Math.floor(reachable.length*.52)],reachable[0]].filter(Boolean);
  const keys=picks.map((p,i)=>({x:ox+(p.x+.5)*cell,y:oy+(p.y+.5)*cell,r:10,collected:false,index:i+1}));
  return {cols,rows,cell,ox,oy,walls,start,keys};
}

function mazeBlocked(x,y,r){
  if(roomType!=='lockdown'||!keyMaze)return false;
  for(const wall of keyMaze.walls){
    const nx=Math.max(wall.x,Math.min(x,wall.x+wall.w)),ny=Math.max(wall.y,Math.min(y,wall.y+wall.h));
    if((x-nx)**2+(y-ny)**2<(r+1)*(r+1))return true;
  }
  return false;
}


function enemyApproach(){
  const point=approachPoint(W,H,movement);
  // When the ship is far behind, reinforcements still attack its perimeter.
  if(defenseShip&&(defenseShip.x<0||defenseShip.y<0||defenseShip.x>W||defenseShip.y>H)){
    // Reject positions in view, including when the ship just crossed an edge.
    const x=point.x+defenseShip.x-W/2,y=point.y+defenseShip.y-H/2;
    if(x<-36||x>W+36||y<-36||y>H+36){point.x=x;point.y=y;}
  }
  if(Math.hypot(point.x-player.x,point.y-player.y)<150){
    point.x=player.x<W/2?W+38:-38;
  }
  return point;
}

function spawnEnemy(entry,forced=null){
  if(enemies.length>=fleetSlots(blackHole))return false;
  if(currentWorld===-1)return false;
  const {x,y}=entry||enemyApproach();
  const allEnemySpecs=world().enemies;
  let enemyPool;
  {
    const roleUnlockRoom={chaser:1,runner:1,shooter:1,tank:5,hunter:8,artillery:11,rammer:14,warden:9};
    enemyPool=allEnemySpecs.filter(spec=>(roleUnlockRoom[spec.role]??20)<=room);
    if(room>=20)enemyPool=allEnemySpecs;
  }
  const spec=forced||pick(patrolPool(enemyPool,enemies,room,'room'));
  const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;
  const lateSpeedFactor=currentWorld===-1||room<10?1:1.05+(room-10)*.012;
  const nexusUpgrades=saveData.coreUpgrades||{};
  const nexusThreatBonus=Math.min(.42,(Number(nexusUpgrades.atk)||0)*.035+(Number(nexusUpgrades.rate)||0)*.018+(Number(nexusUpgrades.hull)||0)*.012+(Number(nexusUpgrades.armor)||0)*.012+(Number(nexusUpgrades.speed)||0)*.01);
  const runThreatBonus=Math.min(.24,Math.max(0,level-1)*.006);
  const scale=(1+room*.078+(level-1)*.07+Math.pow(room/20,2)*.08)*(currentWorld===-1?.48:(1+currentWorld*.19+Math.pow(currentWorld,2)*.018))*(1+nexusThreatBonus+runThreatBonus)*lateStageFactor*(challengeModifier?.enemyHp||1);
  const baseHp=['tank','warden'].includes(spec.role)?48+room*3.2:['shooter','artillery'].includes(spec.role)?34+room*2.5:29+room*2.2;
  const hp=Math.round(baseHp*scale*spec.hp);
  const speedBase=({shooter:58,artillery:48,tank:rand(42,55),warden:47,rammer:rand(65,78),hunter:rand(112,132),runner:rand(105,124)})[spec.role]??rand(72,94);
  const damageBase=({tank:22,warden:15,shooter:12,artillery:16,runner:15,hunter:16,rammer:21})[spec.role]??17;
  const enemy={
    id:'enemy-'+Math.random().toString(36).slice(2),
    x,
    y,
    r:['tank','warden'].includes(spec.role)?12:['shooter','artillery'].includes(spec.role)?9:8,
    hp,
    maxHp:hp,
    speed:(speedBase+room*(['tank','warden'].includes(spec.role)?.5:1.2))*spec.speed*(currentWorld===-1?.78:(1+Math.min(.28,level*.008)+room*.001+currentWorld*.018))*lateSpeedFactor,
    damage:damageBase*(1+room*.021+(level-1)*.028+Math.pow(room/20,2)*.045)*(currentWorld===-1?.42:(1+currentWorld*.065+Math.pow(currentWorld,2)*.012))*(1+Math.min(.22,nexusThreatBonus*.55+runThreatBonus*.45))*lateDamageFactor*spec.damage*(challengeModifier?.enemyDamage||1),
    type:spec.type,
    role:spec.role,
    color:spec.color,
    cd:rand(.8,1.6),
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    telegraph:0,
    shieldHp:0,
    shieldMax:0,
    shieldPulse:rand(.5,1.6),
    chargeTime:0,
    chargeWindup:0,
    chargeX:0,
    chargeY:0,
    chargeVx:0,
    chargeVy:0
  };
  if(roomType==='challenge'){
    enemy.isElite=true;
    enemy.hp=Math.round(enemy.hp*2.15);
    enemy.maxHp=enemy.hp;
    enemy.damage*=1.7;
    enemy.speed*=1.12;
    enemy.shieldMax=Math.round(enemy.hp*.22);
    enemy.shieldHp=enemy.shieldMax;
  }
  if(hardModeActive()){
    enemy.hp=Math.round(enemy.hp*1.65);
    enemy.maxHp=enemy.hp;
    enemy.damage*=1.35;
    enemy.speed*=1.12;
    enemy.hardShieldTimer=rand(5,9);
    enemy.hardShieldActive=0;
    enemy.hardShieldCycle=rand(11,15);
  }
  if(spec.role==='mimic'){enemy.inactive=true;enemy.baitTime=8;}
  enemy.armor=enemyArmor(enemy);
  enemies.push(enemy);
  return enemy;
}

function spawnBossMinion(kind='mini'){
  if(enemies.length>=fleetSlots(blackHole))return;
  if(!player||!blackHole||enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length>=20)return;
  const angle=rand(0,Math.PI*2),radius=blackHole.hollowSun?blackHole.r+30:rand(90,155),x=blackHole.x+Math.cos(angle)*radius,y=blackHole.y+Math.sin(angle)*radius;
  const scale=(1+room*.065+Math.max(0,level-1)*.055)*(1+Math.max(0,currentWorld)*.16);
  const hp=Math.round((kind==='boss'?48:35)*scale*(kind==='boss'?10:8)),worldColors=['#ff865f','#80eaff','#8bffc7','#d5a0ff','#e2d17c'];
  const guardian={
    id:'guardian-minion-'+Math.random().toString(36).slice(2),
    x,
    y,
    r:kind==='boss'?10:9,
    hp,
    maxHp:hp,
    speed:(kind==='boss'?115:96)*(1+Math.max(0,currentWorld)*.08),
    damage:(kind==='boss'?16:12)*(1+room*.018+Math.max(0,level-1)*.025)*(1+Math.max(0,currentWorld)*.09),
    type:kind==='boss'?'SINGULARITY GUARD':'CORE WARDEN',
    role:'hunter',
    color:worldColors[Math.max(0,currentWorld)]||'#d5a0ff',
    cd:rand(.6,1.2),
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    telegraph:0,
    shieldHp:0,
    shieldMax:0,
    guardianMinion:true
  };
  if(hardModeActive()){
    guardian.hp=Math.round(guardian.hp*1.65);
    guardian.maxHp=guardian.hp;
    guardian.damage*=1.35;
    guardian.speed*=1.12;
    guardian.hardShieldTimer=rand(5,9);
    guardian.hardShieldActive=0;
    guardian.hardShieldCycle=rand(11,15);
  }
  guardian.armor=enemyArmor(guardian);
  enemies.push(guardian);
  burst(x,y,worldColors[Math.max(0,currentWorld)]||'#d5a0ff',9);
  sfx('portal');
}

function applyWorldBossDebuff(bh){
  if(!player||!bh)return;
  const worldIndex=Math.max(0,currentWorld);
  if(worldIndex===0){
    player.burn=Math.max(player.burn||0,3.5);
    player.burnDps=Math.max(player.burnDps||0,Math.max(4,player.maxHp*.025));
    burst(player.x,player.y,'#ff9c65',12);
    notify('BOSS CURSE · IGNITED');
  }else if(worldIndex===1){
    player.frozen=Math.max(player.frozen||0,1.1);
    player.slow=Math.max(player.slow||0,2.4);
    burst(player.x,player.y,'#8cecff',14);
    notify('BOSS CURSE · FROSTBOUND');
  }else if(worldIndex===2){
    player.bound=Math.max(player.bound||0,1.8);
    burst(player.x,player.y,'#8bffc7',14);
    notify('BOSS CURSE · ROOT BIND');
  }else{
    const angle=Math.atan2(player.y-bh.y,player.x-bh.x);
    for(let i=0;i<3;i++){
      const a=angle+(i-1)*.32;
      enemyShots.push({sourceId:'singularity',x:bh.x+Math.cos(a)*bh.r,y:bh.y+Math.sin(a)*bh.r,vx:Math.cos(a)*235,vy:Math.sin(a)*235,r:6,life:4,color:'#d6a0ff',attack:'curse',launchLife:4,homing:true,turnRate:2.2,damage:(18+currentWorld*4)*(bh.sirenPower??1)});
    }
    burst(bh.x,bh.y,'#d6a0ff',12);
    notify('BOSS CURSE · HOMING MISSILES');
  }
  sfx('boss_curse');
}

function campaignBossName(step,sector=currentWorld){
  return campaignTitan(sector,step)?.type||
  ['CINDER JUGGERNAUT','CRYO WARDEN','VERDANT EXECUTIONER','RIFT COLOSSUS'][sector]||'VOID CHAMPION';
}

function spawnMiniBoss(){
  if(enemies.length>=fleetSlots(blackHole))return;
  const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;
  const hp=Math.round((620+room*58+Math.pow(room,1.2)*2)*(1+(level-1)*.078)*(1+currentWorld*.22+Math.pow(currentWorld,2)*.012)*lateStageFactor*(player.ascension>=15?1.08:1));
  const colors=['#ff754f','#78eaff','#86ffc2','#d4a0ff'];
  const color=colors[currentWorld]||'#d4a0ff';
  const miniBoss={
    id:'miniboss-'+currentWorld+'-'+room+'-'+Math.random().toString(36).slice(2),
    x:player.x<W/2?W-70:70,
    y:rand(90,H-90),
    r:23,
    hp,
    maxHp:hp,
    speed:(48+room*.7+currentWorld*5)*(1+Math.min(.15,(level-1)*.004)+currentWorld*.025)*(currentWorld!==-1&&room>=10?1.05+(room-10)*.012:1),
    damage:(24+room*.65+currentWorld*5)*(1+(level-1)*.025)*(1+currentWorld*.04)*lateDamageFactor,
    type:campaignBossName(room),
    role:'miniboss',
    isMiniBoss:true,
    color,
    cd:1.25,
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    minionTimer:2.2,
    shieldTriggered:false,
    shieldHp:0,
    shieldMax:0,
    shieldPulse:0,
    shieldCooldown:rand(7,11),
    shieldRecasts:0
  };
  const titan=campaignTitan(currentWorld,room);
  if(titan){
    Object.assign(miniBoss,titan);
    const inset=Math.ceil((titan.span||titan.r*4.1)/2)+4;
    miniBoss.x=player.x<W/2?W-inset:inset;
    miniBoss.y=Math.max(inset,Math.min(H-inset,miniBoss.y));
  }
  if(hardModeActive()){
    miniBoss.hp=Math.round(miniBoss.hp*1.65);
    miniBoss.maxHp=miniBoss.hp;
    miniBoss.damage*=1.35;
    miniBoss.speed*=1.12;
  }
  miniBoss.armor=enemyArmor(miniBoss);
  enemies.push(miniBoss);
}


function finishPortalRoom(){
  if(roomTransition||portalTransition)return;
  if(survival)return;
  roomTransition={phase:'out',elapsed:0,fadeOut:.22,fadeIn:.38,callback:finishPortalRoomNow};
  state='roomTransition';
  hideModal();
  return;
}

function finishPortalRoomNow(){
  if(player.routeFork)commitRoute();
  if(core?.id!=='corvus'&&player&&(player.repairMatrix||0)>0){
    const restored=Math.min(Math.max(0,player.maxHp-player.hp),8*Math.min(3,player.repairMatrix));
    if(restored>0){
      player.hp+=restored;
      recordCombatMetric('healingReceived',restored);
      damageTexts.push({x:player.x+rand(-4,4),y:player.y-player.r-10,vx:0,vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#83ffc5',crit:false});
      burst(player.x,player.y,'#83ffc5',5);
    }
  }
  cleared++;
  if(currentWorld>=0){
    saveData.campaignCheckpoint={world:currentWorld,room:Math.min(world().rooms,room+1),cleared:cleared,updatedAt:Date.now()};
    saveData.lastWorld=currentWorld;
    persist()
  }
  if(room>=world().rooms){
    saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,world().rooms);
    saveData.campaignCheckpoint=null;
    persist();
    completeWorld();
    return
  }
  room++;
  enterRoom();
  saveRunCheckpoint();
  state='playing';
  hideModal();
  last=performance.now();
  updateUI()
}

function continueAfterRoomClear(){
  if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();return;}
  if(pendingPortalReveal){pendingPortalReveal=false;showPortals();return;}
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
  if(player.routeFork)return;
  // Companion access is independent of the automatic room drop.
  if(currentWorld===0&&room>=10&&!saveData.companionSystemUnlocked){
    const unlock=unlockCompanionSystemAfterClear(saveData,currentWorld,room);
    saveData=unlock.saveData;
    if(unlock.newlyUnlocked){
      persist();
      showRegistryNotice();
    }
  }
  // Portal selection is an in-run canvas state, not a menu. Remove any stale menu back controls.
  document.querySelectorAll('#worldHoloBack,.world-holo-back').forEach(button=>button.remove());
  const dialogueScene=currentWorld>=0?inRunCommsScenes.find(scene=>scene.worldIndex===currentWorld&&scene.room===room):null;
  if(dialogueScene&&!roomDialogueShown.has(room)){
    roomDialogueShown.add(room);
    const sceneForPlay=withEvidence(dialogueScene,saveData.storyProgress.recoveredFiles);
    narrative.play(sceneForPlay,{force:true,markSeen:true,presentation:'field',onComplete:()=>showPortals()});
    return;
  }
  awardCoreCurrency();
  clearRoomProjectiles();
  clearAuralisRoomEffects();
  clearNatureRoomEffects();
  featherTraps=[];
  blackHole=null;
  enemies=[];
  openRouteFork(currentWorld>=0?nextSignal(player,room,pick):null);
}

function beginCoreCollapse(){
  if(state!=='playing')return;
  clearFxType='singularity';
  clearAuralisRoomEffects();
  clearFlashRoomEffects();
  clearNatureRoomEffects();
  state='collapse';
  sfx('clear');
  collapseTimer=2.45;
  collapseAge=0;
  pendingPortalReveal=false;
  const coreShardReward=blackHole?.isFinalBoss?160:blackHole?.elite?30:18;
  addShards(coreShardReward);
  notify(blackHole?.isFinalBoss?`FINAL BOSS DEFEATED · +${coreShardReward} VOID SHARDS`:`SINGULARITY DESTROYED · +${coreShardReward} VOID SHARDS`);
  for(const orb of xpDrops){orb.life=999;orb.corePull=true;}
  addEnergy(25);
  if(blackHole?.elite)kills++;
  bullets=[];
  enemyShots=[];
  supernovaBurst(blackHole.x,blackHole.y,blackHole.r||34,blackHole.hollowSun?'#e2d17c':blackHole.isFinalBoss?'#ff79b8':'#bd92ff',!!blackHole.isFinalBoss);
  notify('SINGULARITY COLLAPSE IMMINENT');
}

function beginPortalTransition(portal){
  if(!['portal','station'].includes(state)||portalTransition||roomTransition||!portal)return;
  const pilot=portal.exit?station.pilot:player;
  movement.clear();
  drill?.record('portal');
  portalTransition={
    route:portal,
    elapsed:0,
    startX:pilot.x,
    startY:pilot.y,
    duration:reducedMotion.matches ? .06 : .44,
    travelDuration:reducedMotion.matches ? .06 : .3
  };
  state='portalTransition';
  sfx('portal');
}


// Save the branch and the pilot's position. The portal coordinates are
// projected from the same side of the arena after reflow or reload.
const arenaLabel=c.getAttribute('aria-label');

function advanceRoomClock(dt){
  roomTime+=dt;
  if(roomObjective.hazard)tickRoomHazard(dt);
}

function openRouteFork(signal=null){
  if(survival||player.routeFork)return;
  const step=room+1;
  const boss=step===world().rooms?world().boss:
  [5,10,15].includes(step)?campaignBossName(step):null;
  const gates=routeChoices({
    step,
    world:currentWorld,
    previous:player.route??{mission:roomType},
    boss,
    hasPerks:build.length>0,
    canRepair:core.id!=='corvus',
    canForge:()=>forgeOptions().length>0
  });
  player.routeFork={step,gates,boss,side:player.y>=H/2?-1:1};
  if(signal)player.routeFork.signal=signal;
  if(player.route?.bonus)addShards(player.route.bonus);
  restoreRouteFork();
  saveRunCheckpoint();
}

function restoreRouteFork(){
  const fork=player.routeFork;
  movement.clear(true);
  last=performance.now();
  if(fork.signal){answerSignal(fork);return;}
  if(fork.choice!=null){
    if(fork.gates[fork.choice].service)visitRouteStop(fork);
    else finishPortalRoom();
    return;
  }
  state='portal';
  portals=fork.gates.map(gate=>({...gate,type:'route'}));
  fork.side??=player.y>=H/2?-1:1;
  layoutRoutes(portals,W,H,fork.side);
  blackHole=null;
  selectedPortal=hoveredPortal=null;
  c.setAttribute('aria-label','Fly into a portal with WASD or the joystick, or tap a portal. '+portals.map((g,i)=>
  (i+1)+' from left. '+g.label+'. '+g.benefit+'. '+(g.service?g.destination+'. ':'')+g.desc).join('. '));
  hideModal();
  updateUI();
}

function updatePortalFlight(dt){
  const entered=flyToPortal(player,movement,portals,W,H,dt,reducedMotion.matches,core?.id);
  if(entered){beginPortalTransition(entered);return;}
  selectedPortal=movement.course?.gate||hoveredPortal||null;
  if(!selectedPortal){
    let nearest=Infinity;
    for(const gate of portals){
      const distance=Math.hypot(gate.x-player.x,gate.y-player.y);
      if(distance<gate.r*2.7&&distance<nearest){nearest=distance;selectedPortal=gate;}
    }
  }
}

function updateRouteTransition(dt){
  const tr=portalTransition;
  tr.elapsed+=dt;
  const t=Math.min(1,tr.elapsed/tr.travelDuration),ease=t*t*(3-2*t);
  const pilot=tr.route.exit?station.pilot:player;
  pilot.x=tr.startX+(tr.route.x-tr.startX)*ease;
  pilot.y=tr.startY+(tr.route.y-tr.startY)*ease;
  if(tr.elapsed<tr.duration)return;
  portalTransition=null;
  if(drill){portals=[];finishTraining();return;}
  const fork=player.routeFork;
  if(tr.route.exit)station=null;
  else fork.choice=tr.route.lane;
  c.setAttribute('aria-label',arenaLabel);
  selectedPortal=hoveredPortal=null;
  portals=[];
  if(tr.route.service){
    if(tr.route.service==='shop')shopVisits++;
    visitRouteStop(fork);
    saveRunCheckpoint();
  }else{
    finishPortalRoom();
    // Flight already faded to black. Start the next room without flashing
    // the empty sector between the portal and the room fade.
    if(roomTransition)roomTransition.elapsed=roomTransition.fadeOut;
  }
}

function commitRoute(){
  const fork=player.routeFork;
  if(fork.bay?.stock)player.lastMarketStock=fork.bay.stock;
  player.route=fork.gates[fork.choice];
  delete player.routeFork;
  player.portalEntryEdge=['left','top','right'][fork.choice];
  roomPlan[fork.step]=player.route.mission;
}

function tickRoomHazard(dt){
  const event=roomObjective.hazard;
  event.left=Math.max(0,event.duration-roomTime);
  if(!event.left){completeObjectiveRoom();return;}
  advanceHazard(event,player,movement,dt,()=>{
    damagePlayer((8+room*.65+currentWorld*2)*(hardModeActive()?1.35:1),false);
    burst(player.x,player.y,'#ff8166',12);
  });
}


// Keep station movement independent of the pilot's campaign coordinates.
function stationInventory(fork,service){
  switch(service){
  case 'shop':
  return marketItems(fork.purchased).map(item=>{
    const rank=item.rank?.()||0;
    const maxRank=typeof item.maxRank==='function'?item.maxRank():item.maxRank;
    return {
      ...item,
      rank,
      maxRank,
      price:marketCost(item.cost,rank),
      use:item.buy,
      verb:'BUY',
      used:fork.purchased?.includes(item.id),
      maxed:rank>=maxRank
    };
  });
  case 'forge':
  return forgeOptions().map(item=>({
    ...item,
    price:item.cost,
    use:item.apply,
    verb:'UPGRADE',
    used:fork.forged?.includes(item.id)
  }));
  case 'exchange':{
    const pool=createGeneralPerks().filter(perkAvailable);
    const offer=fork.trade?pool.find(p=>p.title===fork.trade):pool.find(p=>!build.includes(p.title));
    if(!offer||fork.claimed)return [];
    fork.trade=offer.title;
    return [...new Set(build)].filter(Boolean).map(name=>({
      title:name,
      icon:'exchange',
      verb:'TRADE',
      desc:'Receive '+offer.title+'  ·  '+offer.desc,
      use:()=>{
        build.splice(build.indexOf(name),1);
        syncCoreRelics(player,build);
        grantPerk(build,offer);
      }
    }));
  }
  case 'upgrade':
  return chooseUpgrade(fork).map(p=>({...p,rank:p.rank?.(),verb:'INSTALL',use:()=>grantPerk(build,p)}));
  case 'event':
  return [
    {title:'VOID SHARDS',icon:'shards',desc:'Collect 35 Void Shards.',verb:'COLLECT',use:()=>addShards(35)},
    {title:'ENERGY',icon:'lightning',desc:'Gain 55 energy.',verb:'CHARGE',use:()=>addEnergy(55)}
  ];
  case 'heal':
  return [
    {
      title:'REPAIR ARRAY',
      icon:'repair',
      desc:'Restore 40% of Max HP.',
      verb:'REPAIR',
      use:()=>restoreHull(Math.ceil(player.maxHp*.4))
    }
  ];
  }
}

// Draw without replacement. Keep the last six out when there are spare
// alternatives. With a small catalog, forcing a full swap would alternate
// between two fixed sets, so allow overlap but always bring in a new offer.
function rollMarket(ids,previous=[],random=Math.random){
  const fresh=ids.filter(id=>!previous.includes(id));
  const pool=(fresh.length>6?fresh:ids).slice();
  const stock=[];
  while(stock.length<6&&pool.length){
    stock.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
  }
  if(fresh.length&&stock.every(id=>previous.includes(id))){
    stock[Math.floor(random()*stock.length)]=fresh[Math.floor(random()*fresh.length)];
  }
  return stock;
}

function stockStation(s,fork,reroll=false){
  s.items=stationInventory(fork,s.gate.service);
  if(s.gate.service!=='shop')return;
  const ids=s.items.filter(it=>!it.used&&!it.maxed&&(it.id!=='repair'||canBuyRepair())).map(it=>it.id);
  // Persist IDs only. Rebuild prices, ranks and buy actions on resume.
  if(reroll||!s.bay.stock)s.bay.stock=rollMarket(ids,s.bay.stock??player.lastMarketStock);
  s.canReroll=ids.some(id=>!s.bay.stock.includes(id));
  const catalog=new Map(s.items.map(it=>[it.id,it]));
  s.items=s.bay.stock.map(id=>catalog.get(id)).filter(Boolean);
}

function visitRouteStop(fork){
  const gate=fork.gates[fork.choice];
  const bay=fork.bay??={u:.5,v:.698,page:0};
  station={
    gate,
    bay,
    pilot:{r:player.r,speed:player.speed},
    exit:{exit:true,icon:'launch',color:'#79f5fc',opening:0},
    age:0,
    feedback:null,
    hover:null
  };
  stockStation(station,fork);
  portals=[];
  selectedPortal=hoveredPortal=null;
  movement.clear(true);
  state='station';
  last=performance.now();
  layoutStation(station,W,H);
  stationAnnouncement();
  hideModal();
  updateUI();
}

function stationAnnouncement(){
  const {gate,docks,pageCount,bay,canReroll}=station;
  const names=docks.map(d=>d.title+(d.price?' '+d.price+' Void Shards':'')).join(', ');
  c.setAttribute('aria-label',gate.label+'. Use WASD or the joystick. Tap a nearby terminal or press E. '+
  (canReroll?'Q or R rerolls market stock for free. ':
  pageCount>1?'Q or R switches pages. Page'+(bay.page+1)+' of '+pageCount+'. ':'')+
  names+'. Fly through the top portal to enter '+gate.destination+'.');
}

function cycleStation(step){
  if(state!=='station')return;
  const {bay,pageCount,canReroll}=station;
  if(canReroll)stockStation(station,player.routeFork,true);
  else if(pageCount>1)bay.page=(bay.page+step+pageCount)%pageCount;
  else return;
  station.hover=station.confirm=station.feedback=null;
  movement.course=null;
  layoutStation(station,W,H);
  stationAnnouncement();
  sfx(canReroll?'reroll':'ui');
  if(canReroll)saveRunCheckpoint();
}

function dockStatus(dock){
  if(dock.cycle)return '';
  if(player.routeFork.claimed)return 'CLAIMED';
  if(dock.used)return dock.verb==='BUY'?'SOLD':'UPGRADED';
  if(dock.maxed)return 'MAX RANK';
  if((dock.id==='repair'||dock.verb==='REPAIR')&&!canBuyRepair())return 'FULL HP';
  if(dock.verb==='CHARGE'&&energy>=100)return 'FULL ENERGY';
  if(dock.price>shards)return 'NEED '+(dock.price-shards)+' MORE VOID SHARDS';
  return '';
}

function interactStation(dock){
  if(state!=='station'||!dock||nearDock(station)!==dock)return;
  if(dock.cycle){cycleStation(1);return;}
  const blocked=dockStatus(dock);
  if(blocked){
    sfx('unavailable');
    station.feedback={text:blocked,until:station.age+1.25};
    return;
  }
  const fork=player.routeFork;
  if(dock.verb==='TRADE'&&station.confirm!==dock){
    station.confirm=dock;
    station.feedback=null;
    sfx('ui');
    return;
  }
  const service=station.gate.service;
  if(service==='shop'||service==='forge'){
    const list=service==='shop'?'purchased':'forged';
    (fork[list]??=[]).push(dock.id);
    shards-=dock.price;
    dock.used=true;
  }else{
    // A lab, anomaly, repair or trade can be used only once per visit.
    fork.claimed=dock.title;
  }
  dock.use();
  if(dock.used&&dock.maxRank)dock.rank++;
  station.confirm=null;
  station.feedback={
    text:service==='exchange'?'RECEIVED  '+fork.trade:
    (service==='forge'?'UPGRADED  ':service==='shop'?'PURCHASED  ':'ACTIVATED  ')+dock.title,
    until:station.age+1.6,
    dock
  };
  if(dock.id==='repair'||service==='heal')sfx('repair');
  else if(service==='shop')sfx('purchase');
  else if(service==='forge')sfx('forge');
  else if(service==='exchange')sfx('reroll');
  else sfx('objective');
  updateUI();
  saveRunCheckpoint();
}

function updateStation(dt){
  const s=station;
  s.age+=dt;
  const entered=flyToPortal(s.pilot,movement,[s.exit],W,H,dt,reducedMotion.matches,core?.id,true);
  s.bay.u=s.pilot.x/W;
  s.bay.v=s.pilot.y/H;
  const near=nearDock(s);
  if(s.confirm!==near)s.confirm=null;
  if(s.feedback?.until<=s.age)s.feedback=null;
  if(entered)beginPortalTransition(entered);
}

function aimStation(point,id,press){
  const dock=stationDockAt(station,point);
  if(press&&dock&&!dock.exit&&nearDock(station)===dock){
    interactStation(dock);
    return;
  }
  if(dock?.exit){
    movement.course={gate:dock,id};
  }else if(dock){
    // Approach the near side so the core doesn't cover the merchandise.
    const direction=dock.x<W/2?1:-1;
    const x=dock.x===W/2?dock.x:dock.x+direction*dock.r*1.86;
    movement.course={x,y:dock.y+(x===dock.x?-dock.r*1.86:0),id};
  }else movement.course={...point,y:Math.max(H*.085,Math.min(H*.79,point.y)),id};
}

function renderStation(){
  const s=station,p=s.pilot;
  const reduced=reducedMotion.matches;
  const warp=portalTransition?Math.min(1,portalTransition.elapsed/portalTransition.duration):0;
  const time=reduced?0:combatVisuals.time;
  ctx.save();
  ctx.fillStyle='#040a1a';
  ctx.fillRect(0,0,W,H);
  scenery.draw(ctx,W,H,world().id,p.x-W/2,p.y-H/2,time,reduced);
  drawSectorSky(ctx,W,H,world(),stars,p.x-W/2,p.y-H/2,time);
  drawStation(ctx,W,H,s,{
    shards,
    energy:Math.floor(energy),
    hp:Math.ceil(player.hp),
    maxHp:Math.ceil(player.maxHp),
    time,
    reduced,
    warp,
    touch:touchFlight(),
    course:movement.course,
    claimed:player.routeFork.claimed
  },
  drawIcon,dockStatus);
  const tier=evolutionTier(core.id,player);
  const art=coreArtForTier(coreMedia,core.id,tier);
  const baseRadius=Math.min(25,Math.min(W,H)*.036);
  const radius=core.id==='nova'?baseRadius*aetherScale(tier):baseRadius+tier;
  const sprite=combatStrip(art,radius*2*c.width/W,combatVisuals);
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(1-warp*.92,1-warp*.92);
  if(saveData.showSignatureOrbit===true){
    ctx.save();
    ctx.translate(-player.x,-player.y);
    signatures.orbit(ctx,player,core.id,drawIcon,tier);
    ctx.restore();
  }
  drawCrest(ctx,core.id,tier,radius,time);
  if(sprite)combatVisuals.drawBody(ctx,sprite,core,radius,false);
  else{ctx.fillStyle=core.color;ctx.beginPath();ctx.arc(0,0,radius*.7,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  ctx.globalAlpha=Math.max(0,1-s.age/(reduced ? .12 : .46),warp**3);
  ctx.fillStyle='#020715';
  ctx.fillRect(0,0,W,H);
  ctx.restore();
}


// Shared core, weapon and companion galleries. Built into the game by scripts/build.js.
function galleryHero(prefix,extra=''){
  return `<section class="gallery-hero">
    <div class="gallery-stage">
     <div class="gallery-orbits" aria-hidden="true">
      <svg viewBox="-180 -180 360 360" fill="none" stroke="currentColor">
       <circle r="153" opacity=".28"/><circle r="157" opacity=".22" stroke-dasharray="1 9.99" stroke-width="3"/>
       <circle r="136" opacity=".38" stroke-dasharray="66 41" transform="rotate(-14)"/>
       <ellipse rx="215" ry="79" transform="rotate(-24)" opacity=".43"/>
       <ellipse rx="204" ry="74" transform="rotate(-24)" opacity=".14"/>
       <path d="M-190 91l4-4 4 4-4 4z M186 -91l4-4 4 4-4 4z" fill="currentColor"/>
       <g class="gallery-dial">
        <circle r="153" stroke-dasharray="45 195.33" stroke-width="1.7"/>
        <path d="M0-160l5 7-5 7-5-7z M0 160l5-7-5-7-5 7z M160 0l-7 5-7-5 7-5z M-160 0l7 5 7-5-7-5z" fill="currentColor"/>
       </g>
      </svg>
     </div>
     <div id="${prefix}Planet" class="gallery-planet"><span id="${prefix}Glyph" class="gallery-glyph" aria-hidden="true"></span></div>
    </div>
    <div class="gallery-identity" aria-live="polite">
     <div id="${prefix}Kicker" class="gallery-kicker"></div>
     <h3 id="${prefix}Name" class="gallery-name"></h3>
     <p id="${prefix}Description" class="gallery-description"></p>
     ${extra}
    </div>
   </section>`;
}

function galleryRoster(prefix,label,noun,tiles){
  return `<nav class="gallery-roster" aria-label="${label}">
  <button type="button" id="${prefix}Prev" aria-label="Previous ${noun}">‹</button>
  <div class="gallery-track" id="${prefix}Track">${tiles}</div>
  <button type="button" id="${prefix}Next" aria-label="Next ${noun}">›</button>
 </nav>`;
}

function showVoidWeaponInventory(coreId){
  showEquipmentGallery('weapon',coreId);
}

function showCompanionInventory(previewCoreId){
  sfx('portal');
  showEquipmentGallery('companion',previewCoreId);
}

// Use the same orbit trails and idle companion auras as the arena. Only
// the small transparent layer repaints. The artwork stays on its pixel grid.
function paintEquipmentAura(canvas,time,still){
  if(!canvas)return;
  const g=canvas.getContext('2d'),item=canvas.item;
  g.clearRect(0,0,canvas.width,canvas.height);
  if(still||!item)return;
  g.save();
  g.translate(96,96);
  if(item.signatureCoreId){
    g.rotate(-.42);
    drawSignatureWake(g,item.signatureCoreId,item.color,89,66,time*1.35,time);
  }else if(!item.category){
    g.scale(5,5);
    canvas.visuals.time=time;
    drawCompanionAura(g,canvas.visuals,item.id,0,0,{}, {},[]);
  }
  for(let i=0;i<8;i++){
    const u=(time*.42+i*.137)%1,a=i*2.4+.19*time,r=56+28*u;
    const x=Math.round(r*Math.cos(a)),y=Math.round(r*Math.sin(a));
    g.globalAlpha=Math.sin(u*Math.PI)**2;
    g.fillStyle=i%2?item.color:'#fffbe6';
    g.fillRect(x-2,y,5,1);
    g.fillRect(x,y-3,1,7);
  }
  g.restore();
}

// Both screens receive the same owned entry, including its refinement and passive bonuses.
function weaponStatMarkup({stats}){
  // Express flat weapon ATK as a share of the standard 10 ATK before core modifiers.
  const atkPct=stats.atkFlat/BASE_ATK;
  const stat=(label,ratio)=>'<span>'+label+' <b>+'+Math.round(ratio*100)+'%</b></span>';
  return stat('ATK',atkPct)+stat('MAX HP',stats.hpPct)+stat('DEF',stats.armorPct);
}

function weaponStatus(weapon,coreId){
  if(weapon.category==='general')return 'GENERAL PASSIVE ACTIVE';
  return weapon.signatureCoreId===coreId?'SIGNATURE PASSIVE ACTIVE':'STATS ONLY · SIGNATURE INACTIVE';
}

function weaponInspector(weapon,equipped,coreId,coreName){
  const current=`<section class="equipment-current">
  <span style="color:${equipped?.color||'inherit'}">${equipped?itemIcon(equipped):icon('attack','＋')}</span>
  <div><small>${equipped?'EQUIPPED':'WEAPON SLOT'}</small>
   <strong>${equipped?.name||'EMPTY SLOT'}</strong>
   <em>${equipped?weaponStatus(equipped,coreId):'Select a weapon to equip it.'}</em>
  </div>
  ${equipped?'<button type="button" class="equipment-secondary" id="voidWeaponUnequip">UNEQUIP</button>':''}
 </section>`;
  const help=`<p class="equipment-note">${coreName} can equip any weapon. Signature bonuses require the matching core.</p>`;
  if(!weapon)return current+help;
  const isEquipped=weapon===equipped,rank=weapon.refinementLevel;
  const maxed=rank>=MAX_VOID_WEAPON_REFINEMENT,canRefine=weapon.copies>1&&!maxed;
  const source=cores.find(c=>c.id!==coreId&&saveData.equippedVoidWeapons?.[c.id]===weapon.id);
  const signature=cores.find(c=>c.id===weapon.signatureCoreId);
  // Resolve the preview against the destination core without changing any assignments.
  const preview=getVoidWeaponBonuses({...saveData,equippedVoidWeapons:{[coreId]:weapon.id}},coreId);
  const active=!!preview.signaturePassive;
  const next=maxed?null:getOwnedVoidWeapons({
    ...saveData,voidWeaponInventory:{[weapon.id]:1},
    voidWeaponRefinements:{[weapon.id]:rank+1}
  })[0];
  const full=weaponStatMarkup(weapon),applied=weaponStatMarkup(preview);
  return `${current}
 <section>
  <h4>WEAPON STATS</h4><div class="equipment-stats">${full}</div>
  ${full!==applied?'<div class="equipment-applied">On '+coreName+' '+applied+'</div>':''}
 </section>
 <section class="equipment-passive">
  <h4>${signature?'SIGNATURE · '+signature.name:'GENERAL PASSIVE'}</h4>
  <div class="equipment-effect"><strong>${weapon.passive.name}</strong>
   <small class="${active?'':'inactive'}">${active?'ACTIVE':'INACTIVE'} ON ${coreName}</small>
  </div>
  <p>${highlightEffectNumbers(weapon.passive.description)}</p>
  ${next?'<details class="refinement-next"><summary>R'+rank+' → R'+(rank+1)+' · PREVIEW</summary><div class="equipment-stats">'+weaponStatMarkup(next)+'</div><p>'+highlightEffectNumbers(next.passive.description)+'</p></details>':'<strong>✦ R5 · MAX RANK</strong>'}
 </section>
 ${help}
 <div class="equipment-actions">
  ${source?'<p class="equipment-move">Equipping moves this weapon from '+source.name+'.</p>':''}
  <button type="button" data-refine-weapon="${weapon.id}" class="equipment-secondary" ${canRefine?'':'disabled'}>${maxed?'MAX RANK':canRefine?'REFINE · USE 1 COPY':'NEED 1 MORE COPY'}</button>
  <button type="button" data-equip-weapon="${weapon.id}" class="equipment-primary" ${isEquipped?'disabled':''}>${isEquipped?'EQUIPPED':'EQUIP TO '+coreName}</button>
 </div>`;
}

function companionInspector(item,safe,owned,equipped,coreId){
  const passiveOnly=coreId==='corvus'&&item?.id==='solace';
  const unlocked=safe.companionSystemUnlocked;
  const skill=(label,ability,glyph)=>`<section class="equipment-skill">
  <span aria-hidden="true">${glyph}</span><div>
   <h4>${label}</h4><strong>${ability.name}</strong><p>${ability.description}</p>
  </div>
 </section>`;
  return `<section class="gallery-stats"><dl>
  <div><dt>RECRUITED</dt><dd>${owned.length} / ${companions.length}</dd></div>
  <div><dt>EQUIPPED</dt><dd>${equipped?.name||'NONE'}</dd></div>
  <div><dt>COMPANION SLOT</dt><dd>${unlocked?'ONLINE':'LOCKED'}</dd></div>
 </dl></section>
 ${passiveOnly?'<p class="equipment-move">Gentle Light boosts Corvus’s self-healing by 25%. Radiant Pulse and Sanctuary are inactive.</p>':''}
 ${unlocked?'':'<p class="equipment-move">Clear Sector 1, Room 10 to equip a companion.</p>'}
 ${item?skill('BASIC ATTACK',item.basicAttack,icon('attack','⚔'))+
  skill('PASSIVE',item.passive,icon('star','✧'))+
  skill('SIGNATURE',item.signature,icon('sun','✦')):''}
 <button type="button" class="equipment-primary" data-companion-inventory-action="${item?.id||''}" ${item&&unlocked?'':'disabled'}>
  ${!unlocked?'LOCKED':!item?'NOT RECRUITED':item===equipped?'UNEQUIP':'EQUIP'}
 </button>`;
}

// Only the details change on selection. Keep the strip mounted so a refinement,
// transfer or trip to the grid never loses the player's place in the collection.
function showEquipmentGallery(kind,coreId){
  const weapons=kind==='weapon',modal=$('modal');
  const coreName=cores.find(c=>c.id===coreId)?.name||coreId.toUpperCase();
  const backId=weapons?'voidWeaponInventoryBack':'companionInventoryBack';
  const safe=weapons?null:normalizeCompanionSave(saveData);
  const owned=weapons?getOwnedVoidWeapons(saveData):getOwnedCompanions(safe);
  // Undiscovered companions have no identity, artwork or ability data in the DOM.
  const items=weapons?owned:companions.map(c=>owned.includes(c)?c:null);
  const equippedId=weapons?saveData.equippedVoidWeapons?.[coreId]:safe.equippedCompanionId;
  let selected=items.findIndex(item=>item&&item.id===equippedId);
  if(selected<0)selected=Math.max(0,items.findIndex(item=>item&&(!weapons||item.signatureCoreId===coreId)));
  const tiles=items.map((item,i)=>`<button type="button" class="gallery-tile" data-equipment-index="${i}"
  style="--tint:${item?.color||'#7589a5'}">
  <span aria-hidden="true">${item?itemIcon(item):icon('lock','?')}</span>
  <b>${item?.name||'???'}</b><small></small><i aria-hidden="true">✓</i>
 </button>`).join('');
  state=kind+'-inventory';
  syncScreenGraphics();
  dismissTooltips();
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-gallery equipment-gallery '+kind+'-gallery';
  modal.innerHTML=`<div class="gallery-shell">
  <div class="gallery-header">
   <button type="button" id="${backId}" class="gallery-back" aria-label="Back to core selection">←</button>
   <h2>${weapons?'VOID WEAPONS':'COMPANIONS'}</h2>
   ${weapons&&items.length?`<button type="button" id="equipmentBrowse" class="equipment-secondary" aria-label="Browse all weapons" aria-expanded="false" aria-controls="equipmentTrack">
    <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>
    <span>ALL</span> ${items.length}
   </button>`:''}
   <div class="gallery-sector"><span>LOADOUT</span><b>${coreName}</b></div>
  </div>
  ${items.length?galleryRoster('equipment','Choose '+kind,kind,tiles):''}
  <div class="gallery-body">
   ${galleryHero('equipment','<div id="equipmentMeta"></div>')}
   <div class="gallery-inspector" id="equipmentDetails"></div>
  </div>
 </div>`;
  const buttons=[...modal.querySelectorAll('[data-equipment-index]')];
  const aura=document.createElement('canvas');
  aura.id='equipmentAura';
  aura.width=aura.height=192;
  if(!weapons)aura.visuals={time:0,reduced:false,glow:combatVisuals.glow.bind(combatVisuals)};
  aura.setAttribute('aria-hidden','true');
  $('equipmentPlanet').prepend(aura);
  const browse=$('equipmentBrowse'),details=$('equipmentDetails');
  const body=modal.querySelector('.gallery-body');
  const commit=result=>{
    saveData=result.saveData;
    persist();
    sfx(result.refined?'forge':result.unequipped?'release':'latch');
    render(false);
  };
  function render(animate){
    const item=items[selected];
    const equipped=items.find(entry=>entry&&entry.id===(weapons?saveData.equippedVoidWeapons?.[coreId]:saveData.equippedCompanionId));
    const wearing=!!item&&item===equipped;
    const glyph=$('equipmentGlyph');
    aura.item=item;
    portraitFrame=-1;
    modal.style.setProperty('--core-accent',item?.color||(weapons?'#ffd986':'#95b2df'));
    glyph.innerHTML=item?itemIcon(item):weapons?icon('chest','◇'):icon('lock','?');
    if(animate&&!reducedMotion.matches)glyph.animate?.([
      {opacity:.35,transform:'translateY(8px) scale(.9)'},
      {opacity:1,transform:'none'}
    ],{duration:230,easing:'ease-out'});
    $('equipmentKicker').textContent=item?item.rarity.toUpperCase()+' · '+(wearing?'EQUIPPED':'OWNED'):weapons?'VOID WEAPON':'COMPANION';
    $('equipmentName').textContent=item?.name||(weapons?'NO WEAPONS YET':'NOT RECRUITED');
    $('equipmentDescription').textContent=weapons?
    item?.description||'Clear Rooms 5, 10, 15 and 20 for the first time to earn deliveries, or visit the Void Shop.':
    item?.basicAttack?.description||'Find companions in Mystery Deliveries.';
    const meta=$('equipmentMeta');
    if(!item)meta.replaceChildren();
    else if(weapons){
      const rank=item.refinementLevel;
      meta.innerHTML=`COPIES ${item.copies} <span aria-hidden="true">${Array.from({length:MAX_VOID_WEAPON_REFINEMENT},(_,i)=>'<i class="'+(i<rank?'filled':'')+'"></i>').join('')}</span> RANK ${rank}/${MAX_VOID_WEAPON_REFINEMENT}`;
    }else meta.innerHTML=`<strong>${item.epithet}</strong> · ${elementLabel(item.element)} · ${item.role.map(role=>role.replace(/-/g,' ')).join(' / ')} · ×${safe.companionInventory[item.id]}`;
    const focus=document.activeElement;
    const restoreFocus=details.contains(focus)&&focus.matches(':focus-visible');
    details.innerHTML=weapons?weaponInspector(item,equipped,coreId,coreName):companionInspector(item,safe,owned,equipped,coreId);
    if(!buttons.length)return;
    buttons.forEach((button,i)=>{
      const entry=items[i],current=!!entry&&entry===equipped;
      button.classList.toggle('active',i===selected);
      button.classList.toggle('is-equipped',current);
      button.setAttribute('aria-pressed',String(i===selected));
      const summary=weapons?entry.rarity+' · ×'+entry.copies+' · R'+entry.refinementLevel:'';
      button.querySelector('small').textContent=summary;
      button.setAttribute('aria-label',(entry?.name||'Undiscovered companion '+(i+1))+(current?', equipped':'')+(summary?', '+summary:''));
    });
    $('equipmentPrev').disabled=selected===0;
    $('equipmentNext').disabled=selected===items.length-1;
    revealSelection(buttons[selected],!animate);
    if(restoreFocus){
      const next=details.querySelector(focus.matches('[data-refine-weapon]')?'[data-refine-weapon]:enabled':'.equipment-primary:enabled')||buttons[selected];
      next.focus({preventScroll:true});
    }
  }
  details.onclick=event=>{
    const action=event.target.closest('button:enabled');
    if(!action)return;
    const id=items[selected]?.id;
    if(!weapons){
      const result=saveData.equippedCompanionId===id?unequipCompanion(saveData):equipCompanion(saveData,id);
      if(!result.equipped&&!result.unequipped){sfx('unavailable');return;}
      commit(result);
    }else if(action.id==='voidWeaponUnequip'){
      commit(unequipVoidWeapon(saveData,coreId));
    }else if(action.hasAttribute('data-equip-weapon')){
      const result=equipVoidWeapon(saveData,coreId,id);
      if(!result.equipped){sfx('unavailable');notify('COULD NOT EQUIP WEAPON');return;}
      commit(result);
    }else if(action.hasAttribute('data-refine-weapon')){
      const result=refineVoidWeapon(saveData,id);
      if(!result.refined){sfx('unavailable');notify(result.reason==='max-refinement'?'MAX RANK REACHED':'NEED 1 MORE COPY');return;}
      items[selected]=getOwnedVoidWeapons(result.saveData).find(w=>w.id===id);
      commit(result);
      notify('WEAPON REFINED · RANK '+result.level);
    }
  };
  function toggleGrid(open){
    sfx('ui');
    modal.classList.toggle('browsing',open);
    browse.setAttribute('aria-expanded',String(open));
    browse.setAttribute('aria-label',open?'Close weapon grid':'Browse all weapons');
    browse.querySelector('span').textContent=open?'CLOSE':'ALL';
    $(backId).setAttribute('aria-label',open?'Back to weapon details':'Back to core selection');
    const tile=buttons[selected];
    if(open)tile.scrollIntoView({block:'nearest'});
    else revealSelection(tile,true);
    if(document.activeElement?.matches(':focus-visible'))tile.focus({preventScroll:true});
  }
  $(backId).onclick=()=>{
    if(modal.classList.contains('browsing')){toggleGrid(false);return;}
    const keyboard=document.activeElement?.matches(':focus-visible');
    showCoreSelection(coreId);
    if(keyboard)$(weapons?'manageCoreWeapon':'manageCoreCompanion')?.focus();
  };
  if(browse)browse.onclick=()=>toggleGrid(!modal.classList.contains('browsing'));
  if(buttons.length){
    const select=i=>{
      selected=i;
      if(modal.classList.contains('browsing'))toggleGrid(false);
      body.scrollTop=0;
      render(true);
      sfx('ui');
    };
    buttons.forEach((button,i)=>button.onclick=()=>select(i));
    $('equipmentPrev').onclick=()=>select(selected-1);
    $('equipmentNext').onclick=()=>select(selected+1);
    setupSelectorControls('equipment');
  }
  render(false);
}


function clearToast(){toastTimer=0;toastPriority=0;const t=$('toast');if(t){t.classList.remove('show');t.textContent='';}}

function notify(){clearToast()}

function addEnergy(amount){
  if(core?.id==='nova'&&amount>0&&blackSunActive())return 0;
  const before=energy;
  energy=Math.max(0,Math.min(100,energy+amount));
  if(energy-before<amount&&amount>0)notify('ENERGY FULL');
  updateUI();
  return energy-before;
}

function addShards(amount){
  const gain=Math.max(0,Math.floor(amount*(1+.10*Math.min(3,player?.salvageDividend||0))));
  shards=Math.max(0,shards+gain);
  updateUI();
  return shards;
}

function xpRequired(lv){return Math.floor(30+lv*18+Math.max(0,lv-4)*5)}

function applyStartingRank(rank){
  for(let tier=1;tier<=Math.min(4,rank);tier++){
    const evo=applyCoreEvolution(tier*5);
    if(evo?.level===10&&!player.path)coreEvolutionQueue.push(evo);
  }
}

function applyCoreEvolution(lv){
  if(!player||![5,10,15,20].includes(lv))return null;
  player.evolutions=player.evolutions||[];
  if(player.evolutions.some(e=>e.level===lv))return null;
  const id=core?.id||'ember';
  const [title,detail]=evolutionStep(id,lv,player.path);
  let name=title.toUpperCase(),desc=detail;
  player.ascension=lv;
  if(lv===20)energy=100;
  if(id==='ember'&&lv===5)player.burnMult=(player.burnMult||1)*1.30;
  if(id==='frost'){
    if(lv===5)player.frostSlowDuration=2.4;
    if(lv===10)player.glacialBastion=true;
  }
  if(id==='flash'&&lv===15)player.capacitorSurge=true;
  if(id==='remielle'&&lv===20)player.maxVoidflares=4;
  if(id==='nature'&&lv<=10){
    player.natureDroneCap=lv===5?3:4;
    natureDrones=natureDrones.filter(d=>d.hp>0);
    for(let i=0;i<player.natureDroneCap;i++){
      const type=i?'dps':'support',maxHp=droneHull(type);
      const drone=natureDrones[i]??={x:player.x,y:player.y,hp:maxHp,attackTimer:.25,healTimer:1,life:Infinity,boost:0};
      Object.assign(drone,{type,maxHp,hp:Math.min(maxHp,drone.hp),angle:i*2*Math.PI/player.natureDroneCap});
    }
    player.natureDrones=natureDrones;
  }
  const growthDesc=applyEvolutionGrowth(player,id,restoreHull);
  desc += ' ' + growthDesc;
  const evo={level:lv,name,desc,core:id,color:core?.color||'#fff',growth:growthDesc};
  player.evolutions.push(evo);
  player.evoTier=lv/5;
  // Evolution artwork can grow without changing the pilot’s collision radius.
  build.push('LV '+lv+' · '+name);
  burst(player.x,player.y,evo.color,22);
  return evo;
}

// Preview uses an isolated stat object and never triggers combat healing.
function applyEvolutionGrowth(stats,id,heal=()=>{}){
  let growthDesc='';
  if(id==='ember'){
    stats.damage+=1;
    stats.maxHp+=8;
    heal(8);
    stats.armor=(stats.armor||0)+2;
    growthDesc='Growth · +1 ATK, +8 Max HP (restore 8 HP), +2 DEF.';
  }else if(id==='frost'){
    stats.damage+=.8;
    stats.maxHp+=10;
    stats.hp=Math.min(stats.maxHp,stats.hp+10);
    stats.armor=(stats.armor||0)+2;
    growthDesc='Growth · +0.8 ATK, +10 Max HP (restore 10 HP), +2 DEF.';
  }else if(id==='nova'){
    stats.damage+=.8;
    stats.maxHp+=6;
    stats.hp=Math.min(stats.maxHp,stats.hp+6);
    growthDesc='Growth · +0.8 ATK, +6 Max HP (restore 6 HP).';
  }else if(id==='flash'){
    stats.damage+=.9;
    stats.maxHp+=7;
    heal(7);
    growthDesc='Growth · +0.9 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='remielle'){
    stats.damage+=.8;
    stats.maxHp+=7;
    stats.hp=Math.min(stats.maxHp,stats.hp+7);
    growthDesc='Growth · +0.8 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='vengeance'||id==='corvus'){
    stats.damage+=1;
    stats.maxHp+=7;
    if(id==='vengeance')stats.hp=Math.min(stats.maxHp,stats.hp+7);
    growthDesc=id==='corvus'?'Growth · +1 ATK, +7 Max HP.':'Growth · +1 ATK, +7 Max HP (restore 7 HP).';
  }else if(id==='elemental'){
    stats.damage*=1.055;
    stats.maxHp+=8;
    heal(8);
    growthDesc='Growth · +5.5% ATK, +8 Max HP (restore 8 HP).';
  }
  return growthDesc;
}

// Old checkpoints keep every earned bonus. Grant only the new abilities
// and the missing choice, without applying permanent growth a second time.
function restoreAscension(){
  player.ascension=Math.min(20,Math.max(Math.floor(level/5),player.evoTier||0)*5);
  player.evoTier=Math.max(player.evoTier||0,player.ascension/5);
  if(player.ascension>=10&&!player.path&&!coreEvolutionQueue.some(e=>e.level===10)){
    coreEvolutionQueue.unshift({level:10,core:core.id,color:core.color});
  }
}

function showCoreEvolution(){
  if(!coreEvolutionQueue.length)return;
  const evo=coreEvolutionQueue[0];
  state='evolution';
  sfx('level');
  const advance=()=>{
    coreEvolutionQueue.shift();
    if(coreEvolutionQueue.length){showCoreEvolution();return;}
    state='playing';
    updateUI();
    if(levelUpsPending>0){showLevelUp();return;}
    if(player.routeFork){restoreRouteFork();return;}
    hideModal();
    last=performance.now();
    if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();}
    else if(pendingPortalReveal){pendingPortalReveal=false;showPortals();}
  };
  const choose=evo.level===10&&!player.path;
  const spec=ascensions[evo.core];
  const pathLabel=name=>spec.pathLabels?.[name]??name;
  const choices=choose?spec.paths.map(([name,effect,next],i)=>({
    title:pathLabel(name).toUpperCase(),color:evo.color,desc:effect,pathBonus:next,bonusActive:player.ascension>=15,
    evolution:{core:evo.core,level:i?20:5},
    action:()=>{
      player.path=name;
      if(name==='Wildfire')player.burnSplash=true;
      if(name==='Seraph')player.phaseFlowBonus=(player.phaseFlowBonus||0)+1.5;
      build.push('PATH · '+pathLabel(name));
      advance();
    }
  })):[{title:'CONTINUE',color:evo.color,evolution:evo,action:advance}];
  const [title,detail]=evolutionStep(evo.core,evo.level,player.path);
  const desc=choose?'Your path lasts for this run.':highlightEffectNumbers(detail)+(evo.level===20?' Energy restored to 100%.':'');
  const stageLevel=choose?Math.max(evo.level,player.ascension):evo.level;
  const heading=choose?'CHOOSE YOUR PATH':evo.level===15&&player.path?pathLabel(player.path)+' · Ascension':title;
  showModal(core.name+' · EVOLUTION '+stageLevel/5+' / 4',heading.toUpperCase(),desc,choices);
  const modal=$('modal');
  modal.classList.add('evolution-modal');
  if(choose)modal.classList.add('path-modal');
  modal.style.setProperty('--evo',evo.color);
  const stage=document.createElement('div');
  stage.className='evolution-stage';
  if(coreMedia.art?.has(core.id)){
    const canvas=document.createElement('canvas');
    canvas.id='evolutionPreview';
    canvas.width=canvas.height=224;
    canvas.dataset.tier=stageLevel/5;
    canvas.setAttribute('aria-label',core.name+' · Evolution '+stageLevel/5);
    stage.append(canvas);
    portraitFrame=-1;
  }
  const track=document.createElement('ol');
  track.innerHTML=[5,10,15,20].map((lv,i)=>'<li '+(lv===stageLevel?'aria-current="step"':lv<stageLevel?'class="attained"':'')+'>'+evolutionIcon(evo.core,i,'✦')+'<span>LV '+lv+'</span></li>').join('');
  stage.append(track);
  modal.querySelector('.deck-scroll').prepend(stage);
  if(!evo.growth||!modal.querySelector('.choice-summary'))return;
  const growth=document.createElement('span');
  growth.className='evolution-growth';
  for(const bonus of evo.growth.replace(/^Growth · /,'').replace(/\.$/,'').split(', ')){
    const chip=document.createElement('span');
    chip.textContent=bonus;
    growth.append(chip);
  }
  modal.querySelector('.choice-summary').append(growth);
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
    xp-=xpNext;
    level++;
    xpNext=survival?survivalXPRequired(level):xpRequired(level);
    levelUpsPending++;
    player.maxHp+=3;
    restoreHull(5);
    player.damage+=.35;
    if(!survival||level<=20)player.armor=(player.armor||0)+1;
    if([5,10,15,20].includes(level)){
      player.damage+=1.2;
      player.maxHp+=8;
      restoreHull(8);
      const evo=applyCoreEvolution(level);
      if(evo)coreEvolutionQueue.push(evo);
    }else notify('CORE LEVEL '+level);
  }
  updateUI();
  if((coreEvolutionQueue.length||levelUpsPending>0)&&state==='playing'){
    playCoreLevelUpEffect();
    state='levelupIntro';
    const levelingPlayer=player;
    setTimeout(()=>{
      if(player!==levelingPlayer||state!=='levelupIntro')return;
      state='playing';
      if(coreEvolutionQueue.length)showCoreEvolution();
      else if(levelUpsPending>0)showLevelUp();
    },560);
  }
}


function perkRank(title){
  const t=String(title||'').toUpperCase();
  const definition=perkByTitle.get(t)||relicByTitle.get(t);
  if(definition)return player?.[definition.field]||0;
  switch(t){
  case 'OVERCHARGED PHOTONS':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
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
  case 'AETHER: GRAVITATIONAL LENS':return Math.round((player?.aetherPullStrengthBonus||0)/.18);
  case 'AETHER: EVENT HORIZON':
  case 'EVENT HORIZON':return Math.round((player?.aetherStasisBonus||0)/.6);
  case 'AETHER: SINGULARITY AMPLIFIER':
  case 'SINGULARITY AMPLIFIER':return Math.round((player?.aetherCollapsePerCaptureBonus||0)/.12);
  case 'AETHER: COLLAPSING STAR':return Math.round((player?.aetherBossCollapseBonus||0)/.20);
  case 'AETHER: GRAVITY WELL':return Math.round((player?.aetherWellDurationBonus||0)/.8);
  case 'AETHER: LUMINAL OVERDRIVE':return Math.round((player?.aetherBlackSunRadiusBonus||0)/.12);
  case 'AETHER: ORBITAL RESONANCE':return player?.aetherRendPulseBonus?1:0;
  case 'AETHER: BLACK SUN AFTERSHOCK':
  case 'BLACK SUN AFTERSHOCK':return player?.aetherAftershockRank||0;
  case 'AETHER: GRAVITATIONAL RESONANCE':
  case 'GRAVITATIONAL RESONANCE':return player?.aetherSlowFieldRank||0;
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
  case 'CRITICAL PAYLOAD':return buildCount(t);
  case 'SALVAGE PROTOCOL':return player?.shardBonus||0;
  case 'CAPACITOR KILLCHAIN':return Math.floor((player?.energyOnKill||0)/2);
  case 'MAGNETAR FIELD':return Math.max(0,Math.round(((player?.magnet||55)-55)/45));
  case 'PULSE REACTOR':return Math.ceil((player?.pulseAura||0)/24);
  case 'LIGHT FIELD':return player?.lightField||0;
  case 'PHASE RESERVE':return player?.extraDashChargeRank||0;
  case 'AFTERGLOW CAPACITOR':return player?.afterglowCapacitor||0;
  case 'SALVAGE DIVIDEND':return player?.salvageDividend||0;
  case 'LAST STAND':return player?.lastStand||0;
  case 'PHASE MOMENTUM':return player?.phaseMomentumRank||0;
  case 'REPAIR MATRIX':return player?.repairMatrix||0;
  case 'CRITICAL BATTERY':return player?.criticalBattery||0;
  case 'SINGULARITY HUNTER':return player?.singularityHunter||0;
  case 'AEGIS CIRCUIT':return player?.aegisCircuit||0;
  case 'OVERCLOCK RELAY':return player?.overclockRelay||0;
  case 'PRISM FLIGHT: SWIFT CURRENT':return player?.phaseFlowCadence||0;
  case 'PRISM FLIGHT: LASTING RADIANCE':return player?.phaseFlowDuration||0;
  case 'PRISM FLIGHT: PRISM ECHO':return player?.phaseFlowPower||0;
  case 'PRISM FLIGHT: MULTIPLICITY':return player?.phaseFlowExtraStrikes||0;
  case 'CORE SKILL MASTERY':return player?.skillLevel||0;
  case 'GLASS CANNON':return buildCount('GLASS CANNON');
  case 'CORE RESONANCE':return player?.coreResonance||0;
  case 'ARMOR MATRIX':return buildCount(t);
  case 'NATURE: WORLDTREE PROTOCOL':return Math.min(3,Math.round((player?.natureOverdriveBonus||0)/3));
  case 'NATURE: SEEDLING RESERVE':return Number(!!player?.natureSeedling);
  case 'FLASH: STORM CIRCUIT':return player?.flashChainBonus||0;
  case 'FLASH: CAPACITOR CASCADE':return player?.flashCritChainTargets||0;
  case 'CRIMSON: RED HARVEST':return player?.vengeanceRedHarvest||0;
  case 'CRIMSON: LAST RITES':return player?.vengeanceLastRites||0;
  case 'PHASE DRIVE':return Math.min(3,buildCount('PHASE DRIVE'));
  case 'TEMPORAL COMPRESSION':return player?.cooldownReduction||0;
  default:return buildCount(t);
  }
}

// Use the shared rank table; perks without a listed cap can keep stacking.

function perkMaxRank(title){const key=String(title||'').trim().toUpperCase();return PERK_MAX_RANK[key]??Infinity}

function perkAvailable({title}){
  if(!supportsPerk(core?.id,title))return false;
  if(title==='PREDICTIVE TARGETING'&&player?.critChance>=.75)return false;
  if(title==='ARMOR MATRIX'&&player?.armor>=70)return false;
  if(title==='CRITICAL PAYLOAD'&&player?.critDamage>=3.5)return false;
  return perkRank(title)<perkMaxRank(title);
}

function randomPerks(options,count=3){
  return drawPerks(options.filter(perkAvailable),count,Math.random,equippedExclusives());
}

function makeRunPerk(p){
  const rank=()=>player[p.field]||0;
  return {
    ...p,
    color:p.color||core.color,
    id:p.field,
    rank,
    maxRank:p.max,
    cost:p.rare?75:55,
    rarity:p.rare?'rare':undefined,
    action:()=>{
      if(rank()>=p.max)return;
      player[p.field]=rank()+1;
      build.push(p.title);
    }
  };
}


const flashCannonDescription='Add 2 side bolts per rank for 35% ATK each. At full charge, each deals 40% more DMG and jumps to 2 more targets.';
const phantomDescription='Phantom Scythes · Gain 2 per rank. Each mirrors 25% of the slash damage for that target. On swing three, they share its healing cap at 30% siphon efficiency. During Nevermore they orbit instead.';
function createGeneralPerks(){
  return [
    ...newPerks.filter(p=>!perkOwner(p.title)).map(makeRunPerk),
    {
      id:'homing-guidance',
      title:'HOMING GUIDANCE',
      glyph:'◎',
      color:'#d2a0ff',
      cost:70,
      maxRank:1,
      rank:()=>player?.homingProjectiles||0,
      desc:core?.id==='corvus'?'Redirect Phantom Scythes from Side Cannons toward nearby targets.':'Basic attacks and side cannon shots home in on enemies.',
      action:()=>{player.homingProjectiles=1;build.push('Homing Guidance')}
    },
    {
      id:'phase-reserve',
      title:'PHASE RESERVE',
      glyph:'◇',
      color:'#9deaff',
      cost:65,
      maxRank:1,
      rank:()=>player?.extraDashChargeRank||0,
      desc:'Store 1 more dash. Charges refill one at a time.',
      action:()=>{
        player.extraDashChargeRank=1;
        player.dashCharges=Math.min(2,(player.dashCharges||0)+1);
        build.push('Phase Reserve')
      }
    },
    {
      id:'afterglow-capacitor',
      title:'AFTERGLOW CAPACITOR',
      glyph:'✹',
      color:'#c29aff',
      cost:60,
      maxRank:3,
      rank:()=>player?.afterglowCapacitor||0,
      desc:'Recover 8 energy per rank after using your ultimate.',
      action:()=>{
        player.afterglowCapacitor=Math.min(3,(player.afterglowCapacitor||0)+1);
        build.push('Afterglow Capacitor '+player.afterglowCapacitor)
      }
    },
    {
      id:'salvage-dividend',
      title:'SALVAGE DIVIDEND',
      glyph:'⬡',
      color:'#ffe38a',
      cost:45,
      maxRank:3,
      rank:()=>player?.salvageDividend||0,
      desc:'Earn 10% more Void Shards per rank.',
      action:()=>{
        player.salvageDividend=Math.min(3,(player.salvageDividend||0)+1);
        build.push('Salvage Dividend '+player.salvageDividend)
      }
    },
    {
      id:'last-stand',
      title:'LAST STAND',
      glyph:'♥',
      color:'#ff79b8',
      cost:55,
      maxRank:2,
      rank:()=>player?.lastStand||0,
      desc:'At 35% HP or less, deal 15% more damage per rank.',
      action:()=>{player.lastStand=Math.min(2,(player.lastStand||0)+1);build.push('Last Stand '+player.lastStand)}
    },
    {
      id:'phase-momentum',
      title:'PHASE MOMENTUM',
      glyph:'➤',
      color:'#72f6ff',
      cost:60,
      maxRank:2,
      rank:()=>player?.phaseMomentumRank||0,
      desc:'Dash to gain 10% more damage per rank for 2.5s.',
      action:()=>{
        player.phaseMomentumRank=Math.min(2,(player.phaseMomentumRank||0)+1);
        build.push('Phase Momentum '+player.phaseMomentumRank)
      }
    },
    {
      id:'repair-matrix',
      title:'REPAIR MATRIX',
      glyph:'✚',
      color:'#83ffc5',
      cost:50,
      maxRank:3,
      rank:()=>player?.repairMatrix||0,
      desc:survival?'Restore 8 HP per rank after each wave.':'Heal 8 HP per rank when you leave a cleared room.',
      action:()=>{
        player.repairMatrix=Math.min(3,(player.repairMatrix||0)+1);
        build.push('Repair Matrix '+player.repairMatrix)
      }
    },
    {
      id:'critical-battery',
      title:'CRITICAL BATTERY',
      glyph:'ϟ',
      color:'#ffe875',
      cost:55,
      maxRank:3,
      rank:()=>player?.criticalBattery||0,
      desc:'Critical hits restore 2 energy per rank. Cooldown: 0.4s.',
      action:()=>{
        player.criticalBattery=Math.min(3,(player.criticalBattery||0)+1);
        build.push('Critical Battery '+player.criticalBattery)
      }
    },
    {
      id:'singularity-hunter',
      title:'SINGULARITY HUNTER',
      glyph:'◉',
      color:'#c29aff',
      cost:70,
      maxRank:3,
      rank:()=>player?.singularityHunter||0,
      desc:'Deal 12% more damage per rank to singularities and bosses.',
      action:()=>{
        player.singularityHunter=Math.min(3,(player.singularityHunter||0)+1);
        build.push('Singularity Hunter '+player.singularityHunter)
      }
    },
    {
      id:'aegis-circuit',
      title:'AEGIS CIRCUIT',
      glyph:'⬢',
      color:'#8cecff',
      cost:55,
      maxRank:3,
      rank:()=>player?.aegisCircuit||0,
      desc:'After DEF reduces a hit, take 8% less damage per rank.',
      action:()=>{
        player.aegisCircuit=Math.min(3,(player.aegisCircuit||0)+1);
        build.push('Aegis Circuit '+player.aegisCircuit)
      }
    },
    {
      id:'overclock-relay',
      title:'OVERCLOCK RELAY',
      glyph:'»',
      color:'#ff9ed8',
      cost:60,
      maxRank:2,
      rank:()=>player?.overclockRelay||0,
      desc:'Attack faster as energy builds, up to +8% speed per rank.',
      action:()=>{
        player.overclockRelay=Math.min(2,(player.overclockRelay||0)+1);
        build.push('Overclock Relay '+player.overclockRelay)
      }
    }
  ]
}

function levelPerks(){
  const options=[
    ...newPerks.filter(p=>perkOwner(p.title)===core?.id).map(makeRunPerk),
    ...coreRelics.filter(p=>perkOwner(p.title)===core?.id).map(makeRunPerk),
    {title:'OVERCHARGED PHOTONS',glyph:'✦',color:'#ffe38a',desc:'Gain 2.2 ATK.',action:()=>player.damage+=2.2},
    {
      title:'PREDICTIVE TARGETING',
      glyph:'◎',
      color:'#72f6ff',
      desc:'Gain 5% critical chance, up to 75%.',
      action:()=>{
        player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);
        player.critChance=perkStat(player.critChance||0,.05,.75)
      }
    },
    {title:'REACTIVE PLATING',glyph:'⬡',color:'#83ffc5',desc:core.id==='corvus'?'+18 Max HP.':'Gain 18 Max HP and heal 18 HP.',action:()=>{player.maxHp+=18;restoreHull(18)}},
    {title:'ACCELERATED CYCLE',glyph:'»',color:'#c29aff',desc:'Attack 15% faster.',action:()=>boostAttackRate(player,1.15)},
    {title:'KINETIC DRIVE',glyph:'➤',color:'#ff8fcb',desc:'Move 10% faster and attack 8% faster.',action:()=>{player.speed*=1.1;boostAttackRate(player,1.08)}},
    {
      title:'ULTIMATE MASTERY',
      glyph:'✹',
      color:core?.color||'#c29aff',
      desc:coreTactics[core.id].qRank,
      action:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}
    },
    {title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',desc:'Shots pierce 1 more enemy.',action:()=>player.pierce=Math.min(4,(player.pierce||0)+1)},
    {title:'VOID SIPHON',glyph:'♥',color:'#ff79b8',desc:'Heal 2 HP per rank on kill. Cooldown: 0.5s.',action:()=>player.lifeSiphon=(player.lifeSiphon||0)+2},
    {
      title:'SIDE CANNONS',
      glyph:'⊣',
      color:core?.id==='nova'?'#fff0a6':'#72f6ff',
      desc:core.id==='flash'?flashCannonDescription:core.id==='corvus'?phantomDescription:core.id==='nova'?'Add 1 piercing beam per rank, up to 4 beams.':core.id==='remielle'?'Add 2 light lances per rank.':'Add 2 side cannons per rank. They fire with your basic attack.',
      action:()=>player.sideCannons=Math.min(2,(player.sideCannons||0)+1)
    },
    {
      title:'MISSILE SALVO',
      glyph:'➤',
      color:'#d2a0ff',
      desc:'Fire a homing missile every 5s. Rank 2 fires every 3.8s and rank 3 every 2.8s.',
      action:()=>{
        player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
        player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1)
      }
    } ,
    {title:'RICOCHET CIRCUIT',glyph:'↗',color:'#72f6ff',desc:'Shots bounce to 1 more enemy per rank for 65% damage.',action:()=>player.ricochet=Math.min(3,(player.ricochet||0)+1)},
    {title:'CHAIN LIGHTNING',glyph:'ϟ',color:'#ffe875',desc:'Hits chain to 1 more enemy per rank for 55% damage.',action:()=>player.chainLightning=Math.min(3,(player.chainLightning||0)+1)},
    {title:'CRITICAL PAYLOAD',glyph:'✹',color:'#ffe38a',desc:'Critical hits deal 25% more damage.',action:()=>player.critDamage=perkStat(player.critDamage,.25,3.5)},
    {title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',desc:'Gain 1 extra Void Shard per kill.',action:()=>player.shardBonus=(player.shardBonus||0)+1},
    {title:'CAPACITOR KILLCHAIN',glyph:'ϟ',color:'#c29aff',desc:survival?'Gain 2 extra energy per kill. The kill energy reserve refills 1 point faster per second.':'Gain 2 extra energy per kill.',action:()=>player.energyOnKill=(player.energyOnKill||0)+2},
    {title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',desc:perkDescriptions.magnetarField,action:()=>player.magnet=(player.magnet||55)+45},
    {
      title:'PULSE REACTOR',
      glyph:'✺',
      color:'#72f6ff',
      desc:perkDescriptions.pulseReactor,
      action:()=>{
        player.pulseAura=Math.min(170,(player.pulseAura||0)+24);
        player.pulseTimer=Math.min(player.pulseTimer||2.25,1)
      }
    },
    {
      title:'LIGHT FIELD',
      glyph:'☼',
      color:'#fff0a8',
      desc:'Damage nearby enemies every 0.3s. Each rank increases range and damage.',
      action:()=>{
        player.lightField=Math.min(3,(player.lightField||0)+1);
        player.lightFieldTimer=0;
        build.push('Light Field '+player.lightField)
      }
    },
    {
      title:'TEMPORAL COMPRESSION',
      glyph:'◷',
      color:'#9deaff',
      desc:'Reduce core skill, dash and Missile Salvo cooldowns by 10% per rank.',
      action:()=>{
        player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);
        build.push('Temporal Compression '+player.cooldownReduction)
      }
    },
    {
      title:'CORE SKILL MASTERY',
      glyph:core?.id==='ember'?'♨':core?.id==='frost'?'❄':'➤',
      color:core?.color||'#72f6ff',
      desc:coreTactics[core.id].eRank,
      action:()=>{
        player.skillLevel=Math.min(3,(player.skillLevel||0)+1);
        player.skillCooldown=Math.min(player.skillCooldown||0,1);
        build.push('Core Skill Mastery '+player.skillLevel)
      }
    },
    {title:'GLASS CANNON',glyph:'⚔',color:'#ff5a36',desc:'Gain 35% ATK. Lose 12 Max HP.',action:()=>{
      player.damage*=1.35;
      player.maxHp=Math.max(30,player.maxHp-12);
      player.hp=Math.min(player.hp,player.maxHp)
    }}
  ];
  const coreSignaturePerks={
    ember:{title:'EMBER: CINDER MARK',glyph:'♨',color:'#ff9c65',desc:'Burning enemies take 18% more damage from your attacks.',action:()=>{player.cinderMark=true;build.push('Ember: Cinder Mark')}},
    frost:{title:'FROST: SHATTER PROTOCOL',glyph:'❄',color:'#8cecff',desc:'Deal 25% more damage to frozen enemies and 10% more damage to chilled enemies.',action:()=>{player.shatterProtocol=true;build.push('Frost: Shatter Protocol')}},
    nova:{
      title:'AETHER: ORBITAL RESONANCE',
      glyph:'◉',
      color:'#fff7cf',
      desc:'Enemies inside Aether singularities take 15% more damage. Field pulses apply an extra Rend stack.',
      action:()=>{
        player.aetherOrbitalResonance=true;
        player.aetherRendPulseBonus=true;
        build.push('Aether: Orbital Resonance')
      }
    },
    'elemental':{
      title:'PRISM: SPECTRUM MASTERY',
      glyph:'◈',
      color:'#899aff',
      rarity:'rare',
      desc:'RARE · Elemental damage +15%. Prismatic Cataclysm burst damage +10%.',
      action:()=>{
        player.elementalSignature=true;
        player.elementalDamageMult=(player.elementalDamageMult||1)*1.15;
        player.elementalUltMult=(player.elementalUltMult||1)*1.10;
        build.push('Prism: Spectrum Mastery')
      }
    }
  };
  if(core?.id==='flash'||core?.id==='elemental'){for(let i=options.length-1;i>=0;i--)if(options[i].title==='CHAIN LIGHTNING')options.splice(i,1);}
  const signature=coreSignaturePerks[core?.id];
  if(signature&&!player[({ember:'cinderMark',frost:'shatterProtocol',nova:'aetherOrbitalResonance','elemental':'elementalSignature'})[core.id]])options.push(signature);
  // These relics are restricted to their matching core.
  const coreExclusiveAdditions={
    ember:[
      ['EMBER: ASHEN APPETITE','♥','Restore 2 HP when you defeat a burning enemy.',false,()=>{player.emberAppetite=true}],
    ],
    frost:[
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
      ['FLASH: OVERLOAD WINDOW','ϟ','Lightning chains deal 15% more damage.',true,()=>{player.flashChainPower=(player.flashChainPower||1)*1.15}]
    ],
    nature:[
      [
        'NATURE: SEEDLING RESERVE',
        '❧',
        'Drone charges recharge 20% faster. New drones gain 6 Max HP.',
        false,
        ()=>{
          player.natureSeedling=true;
        }
      ],
      ['NATURE: HUNTER BLOOM','✿','DPS drone attacks deal 16% more damage.',true,()=>{player.natureDpsDamageUpgrade=(player.natureDpsDamageUpgrade||0)+1}],
    ],
  };

  function makeCoreExclusivePerk(coreId,entry){
    const [title,glyph,desc,rare,effect]=entry;
    return {
      title,
      glyph,
      color:({ember:'#ff4b2e',frost:'#8cecff',nova:'#fff7cf',flash:'#ffe875',nature:'#70e58a',elemental:'#899aff',vengeance:'#ff304f'})[coreId],
      rarity:rare?'rare':undefined,
      desc:desc.replace(/^RARE · /,''),
      action:()=>{effect();build.push(title);updateUI();}
    };
  }

  const exclusiveCorePerks={
    flash:{
      title:'FLASH: STORM CIRCUIT',
      glyph:'ϟ',
      color:'#ffe875',
      rarity:'rare',
      desc:`RARE · +1 chain jump and +15% chain damage per rank (max 2).`,
      action:()=>{
        player.flashChainBonus=Math.min(2,(player.flashChainBonus||0)+1);
        player.flashChainPower=(player.flashChainPower||1)*1.15;
        build.push('Flash: Storm Circuit')
      }
    },
    flashStatic:{
      title:'FLASH: STATIC OVERLOAD',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'Stunned enemies take 10% more damage. Static Shock heals 3 HP per enemy hit.',
      action:()=>{
        player.flashStaticOverload=true;
        player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;
        build.push('Flash: Static Overload')
      }
    },
    flashCascade:{
      title:'FLASH: CAPACITOR CASCADE',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'When the first bolt lands a critical hit, each rank adds 15% chain damage and 1 jump.',
      action:()=>{
        player.flashCritChainBonus=Math.min(.30,(player.flashCritChainBonus||0)+.15);
        player.flashCritChainTargets=Math.min(2,(player.flashCritChainTargets||0)+1);
        build.push('Flash: Capacitor Cascade')
      }
    },
    flashThunder:{
      title:'FLASH: THUNDER GOD',
      glyph:'ϟ',
      color:'#ffe875',
      rarity:'rare',
      desc:'RARE · Thunderfield strikes 30% faster and deals 20% more damage.',
      action:()=>{
        player.flashQPower=(player.flashQPower||1)*1.20;
        player.flashQSpeed=(player.flashQSpeed||1)*1.30;
        build.push('Flash: Thunder God')
      }
    },
    flashNervous:{
      title:'FLASH: NERVOUS SYSTEM',
      glyph:'ϟ',
      color:'#ffe875',
      desc:'Static Shock stuns last 25% longer and stunned enemies take 10% more damage.',
      action:()=>{
        player.flashStunDurationBonus=(player.flashStunDurationBonus||0)+.25;
        player.flashStunDamageBonus=(player.flashStunDamageBonus||0)+.10;
        build.push('Flash: Nervous System')
      }
    },
    ember:{
      title:'EMBER: PYRE CASCADE',
      glyph:'♨',
      color:'#ff9c65',
      rarity:'rare',
      desc:`RARE · Burn damage +15% per rank.`,
      action:()=>{
        player.pyreCascade=Math.min(3,(player.pyreCascade||0)+1);
        player.burnMult=(player.burnMult||1)*1.15;
        build.push('Ember: Pyre Cascade '+player.pyreCascade)
      }
    },
    elementalCube:{
      title:'PRISM: CUBIC OVERLOAD',
      glyph:'⬢',
      color:'#899aff',
      desc:`Cubes grow 6% larger and deal 10% more damage per rank.`,
      action:()=>{
        player.elementalCubeOverload=Math.min(3,(player.elementalCubeOverload||0)+1);
        player.elementalDamageMult=(player.elementalDamageMult||1)*1.10;
        player.elementalCubeSizeBonus=Math.min(.18,(player.elementalCubeSizeBonus||0)+.06);
        build.push('Prism: Cubic Overload '+player.elementalCubeOverload)
      }
    },
    elementalChain:{
      title:'PRISM: CHAIN REACTION',
      glyph:'ϟ',
      color:'#ffe66d',
      desc:`Lightning jumps to 1 more enemy and deals 15% more chain damage per rank.`,
      action:()=>{
        player.elementalChainReaction=Math.min(2,(player.elementalChainReaction||0)+1);
        player.elementalChainBonus=player.elementalChainReaction;
        player.elementalChainPower=(player.elementalChainPower||1)*1.15;
        build.push('Prism: Chain Reaction '+player.elementalChainReaction)
      }
    },
    elementalFrost:{
      title:'PRISM: FROST LATTICE',
      glyph:'❄',
      color:'#52dcff',
      desc:`Each rank adds 1 Chill stack per Ice hit and lowers the freeze threshold by 1.`,
      action:()=>{
        player.elementalFrostLattice=Math.min(2,(player.elementalFrostLattice||0)+1);
        player.elementalFrostBonus=player.elementalFrostLattice;
        build.push('Prism: Frost Lattice '+player.elementalFrostLattice)
      }
    },
    elementalVerdant:{
      title:'PRISM: VERDANT SWARM',
      glyph:'❧',
      color:'#70e58a',
      rarity:'rare',
      desc:'RARE · During E, Nature cubes fire 3 homing seeds. Each rank adds 1 seed and 5% seed damage. Seeds have 40% critical chance.',
      action:()=>{
        player.elementalVerdantSwarm=Math.min(2,(player.elementalVerdantSwarm||0)+1);
        player.elementalMissileBonus=player.elementalVerdantSwarm;
        player.elementalMissilePower=(player.elementalMissilePower||1)*1.05;
        build.push('Prism: Verdant Swarm '+player.elementalVerdantSwarm)
      }
    },
    elementalBurn:{
      title:'PRISM: BURNING CONSTELLATION',
      glyph:'♨',
      color:'#ff4358',
      rarity:'rare',
      desc:`RARE · Burn damage +20% per rank.`,
      action:()=>{
        player.elementalBurningConstellation=Math.min(2,(player.elementalBurningConstellation||0)+1);
        player.elementalBurnPower=(player.elementalBurnPower||1)*1.20;
        build.push('Prism: Burning Constellation '+player.elementalBurningConstellation)
      }
    }
  };
  const vengeanceExclusivePerks=[
    {title:'CRIMSON: SANGUINE RESERVOIR',glyph:'⬡',color:'#ff8fa3',desc:'Gain 20% more Blood Shield from damage and Sanguine Rampage.',action:()=>{player.vengeanceSanguineReservoir=true;build.push('Crimson: Sanguine Reservoir');}},
    {
      title:'CRIMSON: BLOOD CONVERSION',
      glyph:'♥',
      color:'#ff304f',
      rarity:'rare',
      desc:'RARE · All healing becomes Blood Shield. It can exceed your missing HP.',
      action:()=>{
        player.vengeanceBloodConversion=true;
        const current=player.hp;
        player.hp=player.maxHp;
        const missing=Math.max(0,player.maxHp-current);
        player.hp=current;
        if(missing>0)grantVengeanceShield(missing,'vengeanceHealingShield');
        build.push('Crimson: Blood Conversion');
        updateUI();
      }
    },
    {
      title:'CRIMSON: RED HARVEST',
      glyph:'⟡',
      color:'#ff304f',
      rarity:'rare',
      desc:'RARE · Each rank adds 18% blade damage and grants 2% of blade damage dealt as Blood Shield.',
      action:()=>{
        player.vengeanceRedHarvest=Math.min(3,(player.vengeanceRedHarvest||0)+1);
        build.push('Crimson: Red Harvest '+player.vengeanceRedHarvest);
      }
    },
    {
      title:'CRIMSON: LAST RITES',
      glyph:'☠',
      color:'#ff7189',
      desc:'Each rank adds 0.05% damage reduction per 1% HP missing (75% cap) and 20% more starting shield for Sanguine Rampage.',
      action:()=>{
        player.vengeanceLastRites=Math.min(3,(player.vengeanceLastRites||0)+1);
        build.push('Crimson: Last Rites '+player.vengeanceLastRites);
      }
    }
  ];
  if(core?.id==='vengeance'){
    for(const perk of vengeanceExclusivePerks){
      const already=perk.title==='CRIMSON: BLOOD CONVERSION'?player.vengeanceBloodConversion:perk.title==='CRIMSON: RED HARVEST'?(player.vengeanceRedHarvest||0)>=3:perk.title==='CRIMSON: LAST RITES'?(player.vengeanceLastRites||0)>=3:perk.title==='CRIMSON: SANGUINE RESERVOIR'?player.vengeanceSanguineReservoir:false;
      if(!already)options.push(perk);
    }
  }
  for(const entry of (coreExclusiveAdditions[core?.id]||[])){const perk=makeCoreExclusivePerk(core.id,entry);if(perkAvailable(perk))options.push(perk);}
  const exclusiveCore=exclusiveCorePerks[core?.id];
  if(exclusiveCore&&perkAvailable(exclusiveCore))options.push(exclusiveCore);
  if(core?.id==='flash'){
    for(const key of ['flashStatic','flashCascade','flashThunder','flashNervous']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}
  }
  if(core?.id==='elemental'){
    for(const key of ['elementalCube','elementalChain','elementalFrost','elementalVerdant','elementalBurn']){const perk=exclusiveCorePerks[key];if(perk&&perkAvailable(perk))options.push(perk);}
  }
  const rareSkillPerks={
    ember:{
      title:'EMBER: INFERNAL CONFLUX',
      glyph:'♨',
      color:'#ff9c65',
      desc:'RARE · '+perkDescriptions.infernalConflux,
      action:()=>{
        player.emberSkillRelic=Math.min(3,(player.emberSkillRelic||0)+1);
        build.push('Ember: Infernal Conflux '+player.emberSkillRelic)
      }
    },
    frost:{
      title:'FROST: ABSOLUTE AEGIS',
      glyph:'❄',
      color:'#8cecff',
      desc:'RARE · '+perkDescriptions.absoluteAegis,
      action:()=>{
        player.frostSkillRelic=Math.min(3,(player.frostSkillRelic||0)+1);
        build.push('Frost: Absolute Aegis '+player.frostSkillRelic)
      }
    },
    nova:{
      title:'AETHER: BLACK SUN CATALYST',
      glyph:'◉',
      color:'#fff7cf',
      rarity:'rare',
      desc:`RARE · Black Sun lasts 0.4s longer and deals 8% more periodic damage per rank.`,
      action:()=>{
        player.novaSkillRelic=Math.min(3,(player.novaSkillRelic||0)+1);
        player.aetherBlackSunDurationBonus=(player.aetherBlackSunDurationBonus||0)+.4;
        player.aetherBlackSunDamageBonus=Math.min(.24,(player.aetherBlackSunDamageBonus||0)+.08);
        build.push('Aether: Black Sun Catalyst '+player.novaSkillRelic)
      }
    },
    remielle:{
      title:'AURALIS: DAYBREAK CHORUS',
      glyph:'✧',
      color:core.color,
      desc:`RARE · Each rank adds 22% Prism Flight damage and 0.7s of flight.`,
      action:()=>{
        player.remielleSkillRelic=Math.min(3,(player.remielleSkillRelic||0)+1);
        build.push('Auralis: Daybreak Chorus '+player.remielleSkillRelic)
      }
    }
  };
  const rareCoreSkill=rareSkillPerks[core?.id];
  if(rareCoreSkill&&perkAvailable(rareCoreSkill))options.push({...rareCoreSkill,rarity:'rare'});
  if(core?.id==='nature'){
    options.push({
      title:'NATURE: WORLDTREE PROTOCOL',
      glyph:'❧',
      color:'#70e58a',
      rarity:'rare',
      desc:`RARE · Verdant Overdrive lasts 3s longer and attack drones deal 20% more damage per rank.`,
      action:()=>{
        player.natureWorldtreeProtocol=(player.natureWorldtreeProtocol||0)+1;
        player.natureOverdriveBonus=(player.natureOverdriveBonus||0)+3;
        build.push('Nature: Worldtree Protocol '+perkRank('NATURE: WORLDTREE PROTOCOL'))
      }
    },{title:'NATURE: EVERGREEN COVENANT',glyph:'✧',color:'#70e58a',rarity:'rare',desc:'RARE · Each living drone grants +6% damage and 4% damage reduction.',action:()=>{player.natureEvergreenCovenant=true;build.push('Nature: Evergreen Covenant')}});
  }
  if(core?.id==='remielle'){
    options.push({
      title:'PRISM FLIGHT: SWIFT CURRENT',
      glyph:'✧',
      rarity:'rare',
      color:core.color,
      desc:`Prism Flight strikes 12% faster per rank.`,
      action:()=>{
        player.phaseFlowCadence=Math.min(3,(player.phaseFlowCadence||0)+1);
        build.push('Prism Flight: Swift Current '+player.phaseFlowCadence)
      }
    },{
      title:'PRISM FLIGHT: LASTING RADIANCE',
      glyph:'✧',
      rarity:'rare',
      color:'#ffe3f4',
      desc:`Daybreak Waltz lasts 0.8s longer per rank.`,
      action:()=>{
        player.phaseFlowDuration=Math.min(3,(player.phaseFlowDuration||0)+1);
        build.push('Prism Flight: Lasting Radiance '+player.phaseFlowDuration)
      }
    },{
      title:'PRISM FLIGHT: PRISM ECHO',
      glyph:'✧',
      rarity:'rare',
      color:'#ffd8f0',
      desc:`Prism Flight strikes and every third basic attack deal 18% more damage per rank.`,
      action:()=>{
        player.phaseFlowPower=Math.min(3,(player.phaseFlowPower||0)+1);
        build.push('Prism Flight: Prism Echo '+player.phaseFlowPower)
      }
    },{
      title:'PRISM FLIGHT: MULTIPLICITY',
      glyph:'✧',
      color:'#ffe4ee',
      rarity:'rare',
      desc:`RARE · Each Prism Flight pulse adds 1 strike per rank, up to 4 strikes.`,
      action:()=>{
        player.phaseFlowExtraStrikes=Math.min(3,(player.phaseFlowExtraStrikes||0)+1);
        build.push('Prism Flight: Multiplicity '+player.phaseFlowExtraStrikes)
      }
    })
  }
  options.push(...createGeneralPerks().map(({id,cost,rank,maxRank,...perk})=>perk));
  if(player.sideCannons>=2){for(let i=options.length-1;i>=0;i--)if(options[i].title==='SIDE CANNONS')options.splice(i,1)}
  return options.filter(p=>supportsPerk(core.id,p.title));
}

function showLevelUp(){
  if(levelUpsPending<=0||state!=='playing')return;
  sfx('level');
  state='levelup';
  const picks=randomPerks(levelPerks(),3);
  if(!picks.length){
    levelUpsPending--;
    notify('All perks at max rank. Level bonus applied.');
    if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{
      hideModal();
      last=performance.now();
      if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal){continueAfterRoomClear()}else state='playing'
    }
    return
  }
  showModal('LEVEL '+level+(levelUpsPending>1?' · '+levelUpsPending+' PICKS LEFT':''),'CHOOSE A PERK',exclusiveBuildMarkup(true),picks.map(o=>({
    title:o.title,
    glyph:o.glyph,
    color:o.color,
    desc:o.desc,
    rarity:o.rarity,
    action:()=>{
      grantPerk(build,o);
      levelUpsPending--;
      updateUI();
      if(levelUpsPending>0){state='playing';if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(coreEvolutionQueue.length){state='playing';showCoreEvolution()}else{
        hideModal();
        last=performance.now();
        if(pendingWorldComplete){pendingWorldComplete=false;completeWorld()}else if(pendingPortalReveal){pendingPortalReveal=false;showPortals()}else state='playing'
      }
    }
  })));
}


function cooldownFactor(){return 1-.10*Math.min(3,player?.cooldownReduction||0)}

function dashChargeCapacity(){return 1+Math.min(1,player?.extraDashChargeRank||0)}

function dashCooldownDuration(){return Math.max(1.4,3.5-Math.min(3,player?.dashPower||0)*.55)*cooldownFactor()}

function performDash(){
  if(!trainingAction('dash')||state!=='playing'||!player)return;
  if((player.dashCharges||0)<=0){indicateUnavailable(hud.dashHud);return;}
  drill?.record('dash');
  sfx('dash');
  const ox=player.x,oy=player.y;
  const {headingX:dx,headingY:dy}=movement;
  const color=core?.id==='elemental'?rainbowCoreColor(rand(0,180)):(core?.color||'#72f6ff');
  // Active wakes follow the pilot. A Corvus rift stays at takeoff and
  // ages immediately, independent of the upgraded Riftstep damage.
  const rift=core?.id==='corvus',duration=rift ? .72 : .26;
  dashTrails.push({x:ox,y:oy,dx,dy,life:duration,max:duration,active:!rift,color,phase:rand(0,Math.PI*2)});
  if(dashTrails.length>8)dashTrails.shift();
  dash=.17;
  if(dashCooldown<=0)dashCooldown=dashCooldownDuration();
  player.dashCharges=Math.max(0,player.dashCharges-1);
  if(player.phaseMomentumRank>0)player.dashMomentumTimer=2.5;
  if(player.phaseBattery)addEnergy(4*player.phaseBattery);
  player.inv=Math.max(player.inv,.25);
  player.x=Math.max(12,Math.min(W-12,player.x+dx*86));
  player.y=Math.max(12,Math.min(H-12,player.y+dy*86));
  if(!drill){
    interceptShots(ox,oy);
    if(core.id==='corvus')corvusDash(ox,oy);
    else castDashForm();
  }
  if(player.voidWeaponPassive==='general-chrono-spindle'){
    if(core.id==='nature')player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-1.5);
    else player.skillCooldown=Math.max(0,(player.skillCooldown||0)-1.5);
  }
  if(core.id==='flash'&&player.ascension>=5)flashDash(ox,oy);
  onRelicDash(ox,oy);
}


function newPlayer(){
  return{
    x:W/2,
    y:H/2,
    r:8,
    hp:100,
    maxHp:100,
    speed:190,
    damage:BASE_ATK,
    fireRate:1,
    shotSpeed:400,
    shots:1,
    inv:0,
    element:null,
    core:null,
    dashPower:0,
    magnet:55,
    ultHaste:0,
    critChance:.12,
    critDamage:1.8,
    armor:0,
    evoTier:0,
    pierce:0,
    orbitals:0,
    orbitalStates:[],
    lifeSiphon:0,
    shardBonus:0,
    energyOnKill:0,
    pulseAura:0,
    pulseTimer:0,
    extraDashChargeRank:0,
    dashCharges:1,
    afterglowCapacitor:0,
    salvageDividend:0,
    lastStand:0,
    phaseMomentumRank:0,
    dashMomentumTimer:0,
    repairMatrix:0,
    criticalBattery:0,
    singularityHunter:0,
    aegisCircuit:0,
    overclockRelay:0,
    lightField:0,
    lightFieldTimer:0,
    cooldownReduction:0,
    skillLevel:0,
    emberSkillRelic:0,
    frostSkillRelic:0,
    novaSkillRelic:0,
    remielleSkillRelic:0,
    skillCooldown:0,
    skillActive:0,
    skillRingTick:0,
    skillShield:0,
    skillShieldHp:0,
    skillShieldMax:0,
    frostFieldTick:0,
    frostStormTimer:0,
    frostStormTick:0,
    sideCannons:0,
    autoMissiles:0,
    autoMissileTimer:4,
    voidflares:0,
    maxVoidflares:3,
    luminizeMult:1,
    prismatic:false,
    phaseFlowBonus:0,
    phaseFlowTick:0,
    phaseFlowAttackCount:0,
    phaseFlowCadence:0,
    phaseFlowDuration:0,
    phaseFlowPower:0,
    phaseFlowExtraStrikes:0,
    elementalEmpowerTimer:0,
    elementalDamageMult:1,
    elementalUltMult:1,
    elementalCooldownBonus:0,
    elementalSignature:false,
    elementalCubeSizeBonus:0,
    elementalCubeOverload:0,
    elementalChainBonus:0,
    elementalChainPower:1,
    elementalChainReaction:0,
    elementalFrostBonus:0,
    elementalFrostLattice:0,
    elementalMissileBonus:0,
    elementalMissilePower:1,
    elementalVerdantSwarm:0,
    elementalBurnPower:1,
    elementalBurningConstellation:0,
    bloodlettingTimer:0,
    bloodlettingMaxHpPenalty:0,
    vengeanceUltTimer:0,
    vengeanceShieldCap:0,
    vengeanceShieldHp:0,
    vengeanceShieldDuration:0,
    natureDrones:[],
    natureDroneCharges:2,
    natureDroneCap:2,
    natureDroneChargeTimer:0,
    natureOverdrive:0,
    natureAttackTimer:0,
    flashLinkTimer:0,
    flashFieldTimer:0,
    flashFieldTick:0,
    flashLinkTargets:[]
  }
}

function applyCoreDefaults(o,loadout=saveData){
  elementalSummons=[];
  combatVisuals.reset();
  // Assign core stats from canonical base values; never multiply whatever a prior run left behind.
  core=o;
  element=nativeElementForCore(o.id);
  player.core=o;
  if(o.id==='corvus')Object.assign(player,{
    crows:0,grudge:0,swingCount:0,veilWindow:0,siphonTime:0,reapCooldown:0,drainReady:1,nextDrainFx:0,sovereign:0,
    orbitTime:0,orbitPhase:0,swingHeals:[],corvusSerial:0
  });
  player.element=element;
  for(const perk of newPerks)player[perk.field]=0;
  for(const perk of coreRelics)player[perk.field]=0;
  player.glacialBastion=player.capacitorSurge=false;
  player.relicState={};
  player.secondWindCd=player.batteryCd=player.siphonCd=0;
  player.killEnergyReserve=30;
  player.emberAppetite=player.natureSeedling=player.flashStaticOverload=false;
  applyLaunchStats(player,o,loadout);
  player.voidWeaponPassiveTimer=0;
  player.voidWeaponAutoCount=0;
  player.voidWeaponChargedAttack=false;
  player.voidWeaponNatureTimer=5;
  player.voidWeaponBloodTimer=0;
  player.inv=1.2;
  player.path=null;
  player.ascension=player.charge=player.debt=player.mass=0;
  player.runDamage={};
  player.evoTier=0;
  player.evolutions=[];
  player.pierce=o.pierce??0;
  player.orbitals=0;
  player.orbitalStates=[];
  player.cooldownReduction=0;
  player.predictiveTargetingRank=0;
  player.lifeSiphon=0;
  player.shardBonus=0;
  player.energyOnKill=0;
  player.pulseAura=0;
  player.pulseTimer=0;
  player.extraDashChargeRank=0;
  player.dashCharges=1;
  player.afterglowCapacitor=0;
  player.salvageDividend=0;
  player.lastStand=0;
  player.phaseMomentumRank=0;
  player.dashMomentumTimer=0;
  player.repairMatrix=0;
  player.criticalBattery=0;
  player.singularityHunter=0;
  player.aegisCircuit=0;
  player.overclockRelay=0;
  player.lightField=0;
  player.lightFieldTimer=0;
  player.skillLevel=0;
  player.skillCooldown=0;
  player.skillActive=0;
  player.skillRingTick=0;
  player.skillShield=0;
  player.skillShieldHp=0;
  player.skillShieldMax=0;
  player.frostFieldTick=0;
  player.frostStormTimer=0;
  player.frostStormTick=0;
  skillMissiles=[];
  natureDrones=[];
  skillFx=[];
  player.natureDrones=natureDrones;
  player.natureDroneCharges=2;
  player.natureDroneCap=2;
  player.natureDroneChargeTimer=0;
  player.natureOverdrive=0;
  player.natureOverdriveBonus=0;
  player.natureWorldtreeProtocol=0;
  player.natureEvergreenCovenant=false;
  player.natureDpsDamageUpgrade=0;
  player.aetherGravitationalLensRank=0;
  player.aetherBlackSunDurationBonus=0;
  player.aetherBlackSunDamageBonus=0;
  player.natureAttackTimer=0;
  player.natureAttackCount=0;
  player.flashChainBonus=0;
  player.flashChainPower=1;
  player.flashCritChainBonus=0;
  player.flashCritChainTargets=0;
  player.flashStunDurationBonus=0;
  player.flashStunDamageBonus=0;
  player.flashQPower=1;
  player.flashQSpeed=1;
  player.novaOverclock=false;
  player.novaOverclockCount=0;
  player.cinderMark=false;
  player.shatterProtocol=false;
  player.frostFractureBonus=0;
  player.prismEcho=false;
  player.prismEchoCount=0;
  player.burnMult=1;
  player.burnSplash=false;
  player.phoenixHeal=0;
  player.infernoCrown=false;
  player.frostSlowDuration=1.6;
  player.shatterglass=false;
  player.absoluteZero=false;
  player.laserDamageMult=1;
  player.laserWidthBonus=0;
  player.laserVulnerability=false;
  player.ricochet=0;
  player.voidflares=0;
  player.maxVoidflares=3;
  player.luminizeMult=1;
  player.prismatic=false;
  player.phaseFlowBonus=0;
  player.phaseFlowTick=0;
  player.phaseFlowAttackCount=0;
  player.phaseFlowCadence=0;
  player.phaseFlowDuration=0;
  player.phaseFlowPower=0;
  player.phaseFlowExtraStrikes=0;
  player.phaseFlowCritBonus=0;
  player.phaseFlowBaseCrit=null;
  player.phaseFlowBaseRate=null;
  player.phaseFlowBaseSpeed=null;
  player.elementalEmpowerTimer=0;
  player.elementalDamageMult=1;
  player.elementalUltMult=1;
  player.elementalCooldownBonus=0;
  player.elementalSignature=false;
  player.elementalCubeSizeBonus=0;
  player.elementalCubeOverload=0;
  player.elementalChainBonus=0;
  player.elementalChainPower=1;
  player.elementalChainReaction=0;
  player.elementalFrostBonus=0;
  player.elementalFrostLattice=0;
  player.elementalMissileBonus=0;
  player.elementalMissilePower=1;
  player.elementalVerdantSwarm=0;
  player.elementalBurnPower=1;
  player.elementalBurningConstellation=0;
  player.bloodlettingTimer=0;
  player.bloodlettingMaxHpPenalty=0;
  player.vengeanceUltTimer=0;
  player.vengeanceShieldCap=0;
  player.vengeanceShieldHp=0;
  energy=0;
  ultLevel=0;
  build=[];
  shootCd=0;
}

function applyLaunchStats(stats,o,loadout){
  stats.damage=BASE_ATK*(o.dmg??1);
  stats.speed=190*(o.speed??1);
  stats.fireRate=1*(o.fireRate??1);
  stats.shots=Number.isFinite(o.shots)?o.shots:1;
  stats.baseShots=stats.shots;
  stats.projectileDamagePenalty=.12;
  stats.r=o.r??8;
  stats.maxHp=o.maxHp??100;
  stats.hp=stats.maxHp;
  stats.baseArmor=o.armor;
  stats.armor=stats.baseArmor;
  stats.critChance=o.critChance??.12;
  stats.pierce=o.pierce??0;
  stats.critDamage=1.8;
  stats.shotSpeed=400;
  stats.dashPower=0;
  stats.magnet=55;
  stats.ultHaste=0;
  // Shared permanent upgrades are applied to each core's canonical starting stats on every new run.
  const perm=loadout.coreUpgrades||{};
  const upgradeRank=id=>Math.max(0,Number(perm[id])||0);
  stats.damage+=.5*upgradeRank('atk');
  stats.critChance=Math.min(.75,stats.critChance+.02*upgradeRank('crit'));
  stats.fireRate*=1+.04*upgradeRank('rate');
  stats.maxHp+=5*upgradeRank('hull');
  stats.hp=stats.maxHp;
  stats.armor+=2*upgradeRank('armor');
  stats.speed*=1+.03*upgradeRank('speed');
  applyVoidWeaponStats(stats,getVoidWeaponBonuses(loadout,o.id));
}


const coreUpgradeDefs=[
  {id:'atk',name:'ATTACK MATRIX',glyph:'⚔',desc:'+0.5 ATK per rank.',base:40,max:20},
  {id:'crit',name:'CRITICAL LENS',glyph:'✹',desc:'+2% critical chance per rank.',base:55,max:15},
  {id:'rate',name:'ATK SPEED CONTROL',glyph:'ϟ',desc:'+4% attack speed per rank.',base:50,max:20},
  {id:'hull',name:'MAX HP REINFORCEMENT',glyph:'⬡',desc:'+5 Max HP per rank.',base:35,max:20},
  {id:'armor',name:'DEF LATTICE',glyph:'▦',desc:'+2 DEF per rank.',base:45,max:15},
  {id:'speed',name:'PHASE DRIVE',glyph:'➤',desc:'+3% movement speed per rank.',base:45,max:15}
];

function coreUpgradeRank(coreId,id){
  const upgrades=saveData.coreUpgrades||{};
  if(Number.isFinite(Number(upgrades[id])))return Number(upgrades[id]);
  let best=0;
  for(const value of Object.values(upgrades)){if(value&&typeof value==='object')best=Math.max(best,Number(value[id])||0)}
  return best
}

function coreUpgradeCost(def,rank){return Math.floor(def.base*Math.pow(1.34,rank))}

function awardCoreCurrency(){
  if(currentWorld===-1)return;
  const reward=8+(currentWorld+1)*5+Math.max(0,room-1)*3;
  saveData.coreCurrency=(saveData.coreCurrency||0)+reward;
  persist();
}

function coreUnlockRequirement(id){return CORE_UNLOCK_REQUIREMENTS[id]||null;}

function isCoreUnlocked(id){
  if(developerMode)return true;
  const req=coreUnlockRequirement(id);
  if(!req)return true;
  const requiredWorld=worlds[req.worldIndex];
  return !!requiredWorld&&(saveData.bestRooms?.[req.worldIndex]||0)>=requiredWorld.rooms;
}

function coreUnlockMessage(id){
  const req=coreUnlockRequirement(id);
  return req?`Clear Sector ${req.worldIndex+1} to unlock.`:'CORE LOCKED';
}


// Aether's lens may finish decoding after the loadout selection changes.
function mountCorePortrait(host,c){
  const art=coreMedia.art?.get(c.id);
  host.dataset.core=c.id;
  const mount=()=>{
    if(!host.isConnected||host.dataset.core!==c.id)return;
    host.removeAttribute('aria-busy');
    if(art)host.replaceChildren(art.portrait);
    else if(host.id==='coreHoloGlyph')host.textContent=c.glyph;
    portraitFrame=-1;
  };
  const ready=art?.prepare?.();
  if(!ready)return mount();
  host.setAttribute('aria-busy','true');
  if(host.id==='coreHoloGlyph'){
    host.innerHTML='<span class="roster-still" style="background-position:'+((saveData.coreRanks[c.id]||0)*25)+'% center;background-image:url('+codexDemoUrl(c.id+'-forms','webp')+')"></span>';
  }
  ready.then(mount);
}

function coreLaunchPreview(c,loadout,rank){
  const stats={};
  applyLaunchStats(stats,c,loadout);
  for(let i=0;i<rank;i++)applyEvolutionGrowth(stats,c.id);
  return stats;
}

function showCoreSelection(previewCoreId=null){
  $('overlay').classList.remove('hidden','closing');
  // Backfill Companion access for existing saves that completed the campaign before this system was added.
  const campaignAlreadyPassedUnlock=(Number(saveData.bestRooms?.[0])||0)>=10||Number(saveData.lastWorld)>0||Number(saveData.campaignCheckpoint?.world)>0||(typeof allWorldsCleared==='function'&&allWorldsCleared());
  if(!survival&&!saveData.companionSystemUnlocked&&campaignAlreadyPassedUnlock){saveData=normalizeCompanionSave(saveData);saveData.companionSystemUnlocked=true;persist();}
  clearToast();
  state='coreselect';
  syncScreenGraphics();
  const modal=$('modal');
  let selected=Math.max(0,cores.findIndex(c=>c.id===(previewCoreId||player.coreId)));
  modal.className='modal core-gallery';
  const location=survival?'SURVIVAL':currentWorld<0?'TRAINING':world().name;
  modal.innerHTML=`<div class="gallery-shell">
  <div class="gallery-header">
   <button type="button" id="coreHoloBack" class="gallery-back" aria-label="Back to ${survival?'Survival':'campaign map'}">←</button>
   <h2>CHOOSE A CORE</h2>
   <div class="gallery-sector">${!survival&&currentWorld>=0?'<span>SECTOR '+String(currentWorld+1).padStart(2,'0')+'</span>':''}<b>${location}</b></div>
  </div>
  ${galleryRoster('coreHolo','Choose core','core',cores.map((c,i)=>`<button type="button" class="gallery-tile" data-holo-core="${i}" style="--tint:${c.color}" aria-label="${c.name}${isCoreUnlocked(c.id)?'':', locked'}">
    <span class="roster-still" aria-hidden="true" style="background-position:${(saveData.coreRanks[c.id]||0)*25}% center;background-image:url('${codexDemoUrl(c.id+'-forms','webp')}')"></span><b>${c.name.replace(/\s+CORE$/i,'')}</b>${isCoreUnlocked(c.id)?'':icon('lock','⌁')}
   </button>`).join(''))}
  <div class="gallery-body">
   ${galleryHero('coreHolo')}
   <div class="gallery-inspector">
    <section class="gallery-stats">
     <h4>DEPLOYMENT STATS</h4>
     <dl>
      <div><dt>ATK</dt><dd id="coreHoloAttack"></dd></div>
      <div><dt>MAX HP</dt><dd id="coreHoloSpeed"></dd></div>
      <div><dt>DEF</dt><dd id="coreHoloHull"></dd></div>
      <div><dt>ELEMENT</dt><dd id="coreHoloElement"></dd></div>
      <div><dt>ATK SPEED</dt><dd id="coreHoloFireRate"></dd></div>
      <div><dt>SIZE</dt><dd id="coreHoloSize"></dd></div>
     </dl>
    </section>
    <section class="gallery-strip" id="coreHoloAbilities" aria-label="Core abilities"></section>
    <section class="gallery-strip" id="coreHoloEvolutions"></section>
    <section class="gallery-rank">
      <div id="rankNotice" role="status"></div>
      <button type="button" id="coreRankUp" aria-describedby="rankNotice"></button>
    </section>
    <div class="gallery-gear">
     <div id="coreVoidWeaponSlot"></div><div id="coreCompanionSlot"></div>
    </div>
    <button type="button" id="coreHoloDeploy"></button>
   </div>
  </div>
 </div>`;
  const desc=$('coreHoloDescription');
  function displayStats(c,rank){
    const stats=coreLaunchPreview(c,saveData,rank);
    $('coreHoloAttack').textContent=stats.damage.toFixed(2);
    $('coreHoloSpeed').textContent=stats.maxHp;
    $('coreHoloHull').textContent=stats.armor;
    $('coreHoloElement').innerHTML=elementLabel(coreDetails[c.id].element);
    $('coreHoloFireRate').textContent=stats.fireRate.toFixed(2)+'/s';
    $('coreHoloSize').textContent=({ember:'Large',vengeance:'Large',frost:'Small',flash:'Small',remielle:'Small'})[c.id]||'Medium';
  }

  function celebrateRank(rank){
    if(reducedMotion.matches)return;
    const planet=$('coreHoloPlanet');
    const flash=document.createElement('div');
    flash.className='rank-bloom';
    flash.setAttribute('aria-hidden','true');
    flash.innerHTML=Array.from({length:20},(_,i)=>
      `<i style="--angle:${i*18}deg;--reach:${i%2?48:62}%;--delay:${i%4*35}ms"></i>`).join('')+
      `<b>RANK UP · ${rank} / 4</b>`;
    planet.parentElement.append(flash);
    flash.addEventListener('animationend',event=>{
      if(event.target===flash)flash.remove();
    });
  }

  function refreshRank(){
    const c=cores[selected],rank=saveData.coreRanks[c.id]||0;
    const cost=rankCosts[rank],button=$('coreRankUp'),unlocked=isCoreUnlocked(c.id);
    displayStats(c,rank);
    const position=rank*25+'% center';
    modal.querySelector('[data-holo-core="'+selected+'"] .roster-still').style.backgroundPosition=position;
    const fallback=$('coreHoloGlyph').querySelector('.roster-still');
    if(fallback)fallback.style.backgroundPosition=position;
    portraitTier=0;
    portraitFrame=-1;
    $('rankNotice').innerHTML=`<strong>Rank ${rank}</strong><i class="rank-meter" aria-hidden="true">${rankCosts.map((_,i)=>`<i class="${i<rank?'filled':''}"></i>`).join('')}</i>
      <span>${universalShardIcon()} ${saveData.coreShards.toLocaleString('en-US')} Universal Shards</span>`;
    button.disabled=!cost||!unlocked;
    button.classList.toggle('preview-only',!!cost&&saveData.coreShards<cost);
    for(const icon of modal.querySelectorAll('#coreHoloEvolutions [data-tier]')){
      icon.classList.toggle('rank-earned',Number(icon.dataset.tier)<=rank);
    }
    button.textContent=!unlocked?'Locked':!cost?'Max rank':saveData.coreShards<cost?'Preview rank '+(rank+1):'Rank Up · '+cost;
  }

  $('coreRankUp').onclick=()=>{
    const c=cores[selected];
    if(!isCoreUnlocked(c.id)||$('coreRankUp').disabled)return;
    const rank=saveData.coreRanks[c.id]||0,cost=rankCosts[rank];
    const missing=cost-saveData.coreShards;
    const before=coreLaunchPreview(c,saveData,rank);
    const after=coreLaunchPreview(c,saveData,rank+1);
    const changes=[['ATK',before.damage,after.damage,2],['Max HP',before.maxHp,after.maxHp,0],
      ['DEF',before.armor,after.armor,0]];
    if(c.id==='nature'&&rank<2)changes.push(['Drones',2+rank,3+rank,0]);
    if(rank===3)changes.push(['Energy',0,100,0]);
    const rows=changes.filter(([,a,b])=>a!==b).map(([label,a,b,d])=>
      `<div><span>${label}</span><span>${a.toFixed(d)} → <b>${b.toFixed(d)}</b></span><b>+${(b-a).toFixed(d)}</b></div>`).join('');
    const [title,detail]=evolutionStep(c.id,(rank+1)*5);
    const spec=ascensions[c.id];
    const paths=rank===1||rank===2;
    const unlock=paths?
      `<div>${rank===1?'Choose a path when you start a run.':'Choose one of these bonuses at the start of each run.'}</div>`+
      spec.paths.map(path=>`<div class="rank-path"><b>${spec.pathLabels?.[path[0]]||path[0]}</b> ${path[rank]}</div>`).join(''):
      `<div>${detail}</div>`;
    const dialog=document.createElement('dialog');
    dialog.className='rank-confirm';
    dialog.setAttribute('aria-labelledby','rankTitle');
    dialog.innerHTML=`<div class="rank-heading">${universalShardIcon()}<div>${c.name}
      <div id="rankTitle">Rank ${rank} → ${rank+1}</div></div></div>
      <div class="rank-subtitle">Start every run at evolution ${rank+1}.</div>
      <div class="rank-deltas">${rows||'No stat changes this rank.'}</div>
      <div class="rank-unlock"><strong>${title}</strong>${unlock}</div>
      <div class="rank-price">${missing>0?`You need ${missing} more Universal ${missing===1?'Shard':'Shards'}. Find them in Mystery Deliveries.`:`Universal Shards <b>${saveData.coreShards} → ${saveData.coreShards-cost}</b>`}</div>
      <footer><button type="button" autofocus>${missing>0?'Close':'Cancel'}</button><button type="button" ${missing>0?'disabled':''}>Rank Up · ${cost}</button></footer>`;
    modal.append(dialog);
    dialog.onkeydown=e=>e.stopPropagation();
    dialog.onclose=()=>dialog.remove();
    const [cancel,confirm]=dialog.querySelectorAll('button');
    cancel.onclick=()=>dialog.close();
    confirm.onclick=()=>{
      if(!dialog.open||missing>0)return;
      dialog.close();
      if(state==='coreselect'&&cores[selected]===c)commitRank(c,rank);
    };
    dialog.showModal();
  };

  function commitRank(c,rank){
    let profile=saveData;
    // Developer runs must never persist their temporary unlocks.
    if(developerMode){
      try{profile=JSON.parse(localStorage.getItem(SAVE_KEY));}
      catch{profile=null;}
    }
    const next=Number.isFinite(profile?.coreCurrency)&&(profile.coreRanks?.[c.id]||0)===rank&&rankUp(profile,c.id);
    if(!next||!writeProfile(next)){
      $('rankNotice').textContent='Couldn’t save. You kept your shards.';
      return;
    }
    saveData.coreRanks=next.coreRanks;
    saveData.coreShards=next.coreShards;
    modal.querySelector('.rank-bloom')?.remove();
    refreshRank();
    celebrateRank(next.coreRanks[c.id]);
    sfx('forge');
  }

  function selectCore(index,animate=true){
    modal.querySelector('.rank-bloom')?.remove();
    selected=(index+cores.length)%cores.length;
    const c=cores[selected],unlocked=isCoreUnlocked(c.id);
    dismissTooltips();
    modal.style.setProperty('--core-accent',c.color);
    modal.dataset.selectedCore=String(selected);
    modal.classList.toggle('aether-gallery',c.id==='nova');
    const glyph=$('coreHoloGlyph');
    mountCorePortrait(glyph,c);
    if(animate&&!reducedMotion.matches)glyph.animate?.([
      {opacity:.4,transform:'translateY(8px) scale(.93)'},
      {opacity:1,transform:'none'}
    ],{duration:230,easing:'ease-out'});
    portraitFrame=-1;
    portraitTier=0;
    if(animate)playCoreSound(c.id,'preview');
    const safeAttr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const iconStrip=(items,ability=false)=>items.map(([glyph,title,tip,label],i)=>'<button type="button" class="core-holo-mini-icon" data-tier="'+(ability?0:i+1)+'" data-tip-title="'+safeAttr(title)+'" data-tip-desc="'+safeAttr(tip)+'" aria-label="'+safeAttr(title+': '+tip)+'">'+(ability?abilityIcon(c.id,i,glyph):evolutionIcon(c.id,i,glyph))+'<small>'+safeAttr(label||title.split(' · ')[0])+'</small></button>').join('');
    const iconInfo=coreIconInfo[c.id]||coreIconInfo.ember;
    $('coreHoloAbilities').innerHTML='<h4>ABILITIES</h4>'+iconStrip(iconInfo.a,true);
    $('coreHoloEvolutions').innerHTML='<h4>EVOLUTIONS</h4>'+iconStrip(iconInfo.e);
    $('coreHoloKicker').textContent=c.reliquary.toUpperCase()+(unlocked?'':' · LOCKED');
    $('coreHoloName').textContent=c.name.toUpperCase();
    // Each slot keeps the equipment name, active bonus and the inventory action together.
    const gear=(id,glyph,category,name,detail,action,color,disabled=false)=>
    `<button type="button" id="${id}" style="--gear:${color}" ${disabled?'disabled':''}>
   <span class="gear-glyph">${glyph}</span><small>${category}</small>
   <strong>${name}</strong><em>${detail}</em><span class="gear-action">${action}</span>
  </button>`;
    const weapon=getVoidWeapon(saveData.equippedVoidWeapons?.[c.id]);
    $('coreVoidWeaponSlot').innerHTML=gear('manageCoreWeapon',weapon?itemIcon(weapon):icon('attack','＋'),
    'VOID WEAPON',weapon?.name||'NO WEAPON',
    weapon?weaponStatus(weapon,c.id):'Equip for stat bonuses.',
    weapon?'CHANGE →':'EQUIP →',weapon?.color||'#ffe3a7');
    $('manageCoreWeapon').onclick=()=>showVoidWeaponInventory(c.id);
    const companion=getCompanion(saveData.equippedCompanionId),available=!!saveData.companionSystemUnlocked;
    const passiveOnly=c.id==='corvus'&&companion?.id==='solace';
    $('coreCompanionSlot').innerHTML=gear('manageCoreCompanion',companion?itemIcon(companion):icon(available?'star':'lock','◇'),
    passiveOnly?'PASSIVE ONLY':'COMPANION',companion?.name||(available?'NO COMPANION':'COMPANION LOCKED'),
    passiveOnly?'Gentle Light · +25% healing':companion?'Joins you in combat.':available?'Choose a companion.':'Clear Sector 1, Room 10 to unlock.',
    companion?'CHANGE →':available?'EQUIP →':'LOCKED',companion?.color||'#a7dfff',!available);
    if(available)$('manageCoreCompanion').onclick=()=>showCompanionInventory(c.id);
    const deploy=$('coreHoloDeploy');
    deploy.disabled=!unlocked;
    deploy.innerHTML=unlocked?'DEPLOY <span>→</span>':'CORE LOCKED <span>⌁</span>';
    $('coreHoloPrev').disabled=selected===0;
    $('coreHoloNext').disabled=selected===cores.length-1;
    const nodes=modal.querySelectorAll('[data-holo-core]');
    nodes.forEach((button,i)=>{
      button.classList.toggle('active',i===selected);
      button.classList.toggle('locked',!isCoreUnlocked(cores[i].id));
      button.setAttribute('aria-current',String(i===selected));
    });
    revealSelection(nodes[selected],!animate);
    refreshRank();
    desc.textContent=unlocked?c.desc:coreUnlockMessage(c.id);
    desc.scrollTop=0;
  }

  function deployCore(){
    const c=cores[selected];
    if(!isCoreUnlocked(c.id)){notify(coreUnlockMessage(c.id));return;}
    playCoreSound(c.id,'deploy');
    applyCoreDefaults(c);
    if(saveData.coreRanks?.[c.id])applyStartingRank(saveData.coreRanks[c.id]);
    saveRunCheckpoint();
    notify(c.name+' DEPLOYED');
    const enterRun=()=>{
      hideModal();state='playing';last=performance.now();updateUI();
      if(coreEvolutionQueue.length)showCoreEvolution();
    };
    const intro=!survival&&currentWorld>=0?worldIntroScenes[currentWorld]:null;
    loadSectorGraphics(survival?'survival':currentWorld,survival?'Survival':world().name,()=>{
      if(intro)narrative.play(intro,{force:true,markSeen:true,onComplete:enterRun});
      else enterRun();
    },c.id);
  }
  modal.querySelectorAll('[data-holo-core]').forEach((b,i)=>b.addEventListener('click',()=>selectCore(i)));
  $('coreHoloPrev').onclick=()=>selectCore(Math.max(0,selected-1));
  $('coreHoloNext').onclick=()=>selectCore(Math.min(cores.length-1,selected+1));
  $('coreHoloDeploy').onclick=deployCore;
  $('coreHoloBack').onclick=survival?leaveSurvival:showWorldSelect;
  setupSelectorControls('coreHolo');
  selectCore(selected,false);
}


function showCoreDetails(id){
  const data=coreDetails[id];
  if(!data)return showCoreSelection();
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal core-details-modal';
  const c=cores.find(c=>c.id===id),name=c.name;
  const statRows=[
    ['ATK',(BASE_ATK*c.dmg).toFixed(1)],['ATK SPEED',c.fireRate.toFixed(2)+'/s'],
    ['MOVE SPEED','×'+c.speed.toFixed(2)],['MAX HP',c.maxHp],
    ['DEF',c.armor],['CRIT CHANCE',Math.round((c.critChance??.12)*100)+'%'],
    ['ELEMENT',elementLabel(data.element)]
  ];
  const statMarkup=statRows.map(([k,v])=>`<div class="core-stat"><span>${k}</span><b>${v}</b></div>`).join('');
  const abilities=coreIconInfo[id].a.map(([key,name,desc,label])=>({key,name,desc,label:label||name.split(' · ')[0]}));
  const abilityMarkup=abilities.map((a,i)=>`<div class="core-ability-icon" tabindex="0" data-tip-title="${a.name.replace(/"/g,'&quot;')}" data-tip-desc="${a.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${a.name}: ${a.desc.replace(/"/g,'&quot;')}"><span>${abilityIcon(id,i,a.key)}</span><small>${a.label}</small></div>`).join('');
  const evoGrowth=coreTactics[id].growth;
  const evoNames=coreIconInfo[id].e;
  const evoMarkup=evoNames.map((e,i)=>{
    const detail=`${e[2]} ${evoGrowth}`;
    return `<div class="core-evo-icon" tabindex="0" data-tip-title="LV ${[5,10,15,20][i]} · ${e[1]}" data-tip-desc="${detail.replace(/&/g,'&amp;').replace(/"/g,'&quot;') }" aria-label="Level ${[5,10,15,20][i]} ${e[1]}: ${detail}"><span>${evolutionIcon(id,i,e[0])}</span><small>LV ${[5,10,15,20][i]}</small></div>`
  }).join('');
  const exclusiveItems=PERKCODEXDATA
  .filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title])
  .map(([title,glyph,desc])=>({
    name:title.split(': ').at(-1),
    glyph,
    desc:(PERK_RARITY[title]==='rare'?'Rare · ':'')+desc.replace(/^Rare · /i,'')
  }));
  const motifs={
    ember:'<i class="motif-fire"></i><i class="motif-fire m2"></i><i class="motif-fire m3"></i>',
    frost:'<i class="motif-ice"></i><i class="motif-ice m2"></i><i class="motif-ice m3"></i>',
    nova:'<i class="motif-laser"></i><i class="motif-laser m2"></i><i class="motif-star"></i>',
    remielle:'<i class="motif-feather"></i><i class="motif-feather m2"></i><i class="motif-feather m3"></i>',
    'elemental':'<i class="motif-elemental"></i><i class="motif-elemental m2"></i><i class="motif-elemental m3"></i>',
    flash:'<i class="motif-lightning"></i><i class="motif-lightning m2"></i><i class="motif-lightning m3"></i>',
    nature:'<i class="motif-leaf"></i><i class="motif-leaf m2"></i><i class="motif-leaf m3"></i>',
    vengeance:'<i class="motif-crimson"></i><i class="motif-crimson m2"></i><i class="motif-crimson m3"></i>'
  }[id];
  renderDeck(menuHeading(data.element+' · BASE STATS',name,null,'coreDetailsBack','core selection'),
  `<div class="core-detail-scroll core-visual-layout"><section class="core-detail-block core-stats-block"><h3>CORE STATS</h3><div class="core-stat-grid">${statMarkup}</div></section><section class="core-detail-block core-visual-block"><h3>CORE PREVIEW</h3><div class="core-visual-stage orb-render-stage ${id}" aria-label="${name} orb render"><div class="orb-render ${id}"><i class="orb-aura"></i><i class="orb-wing wing-left"></i><i class="orb-wing wing-right"></i><i class="orb-core"></i><i class="orb-orbit orbit-one"></i><i class="orb-orbit orbit-two"></i><i class="orb-spark spark-one"></i><i class="orb-spark spark-two"></i></div></div></section><section class="core-detail-block core-abilities-block"><h3>ABILITIES</h3><div class="core-ability-grid">${abilityMarkup}</div></section><section class="core-detail-block core-evolutions-block"><h3>EVOLUTIONS</h3><div class="core-evo-grid">${evoMarkup}</div></section><section class="core-detail-block core-exclusive-block"><h3>EXCLUSIVE PERKS</h3><div class="core-exclusive-icons">${exclusiveItems.map((u,i)=>`<span tabindex="0" role="button" data-tip-title="${u.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" data-tip-desc="${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${u.name}: ${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${perkIcon(u.glyph,u.name,id)}<small>${u.name}</small></span>`).join('')}</div></section></div>`);
  const portrait=coreMedia.art?.get(id)?.portrait;
  if(portrait)modal.querySelector('.orb-render-stage').replaceChildren(portrait);
  $('coreDetailsBack').onclick=()=>showCoreSelection(id);
}


// Reuse one navigation row for the in-run, loadout and campaign menus.
function menuHeading(section,title,symbol,backId='',destination=''){
  const back=backId?`<button type="button" class="deck-back" id="${backId}" title="Back to ${destination} (Esc)" aria-label="Back to ${destination}">←</button>`:'';
  return `<div class="deck-heading">${back}<div class="deck-label"><div class="eyebrow">${section}</div><h2 id="menuHeading">${title}</h2></div>
  ${symbol?`<span class="deck-emblem" aria-hidden="true">${icon(symbol,'✦')}</span>`:''}</div>`;
}

// The header has its own row. Only its sibling scrolls, so even a raised
// or animated card stays clipped below the header at every UI scale.
function renderDeck(heading,content=''){
  const modal=$('modal');
  const top=modal.querySelector(':scope > .deck-scroll')?.scrollTop||0;
  const previousTitle=top&&modal.querySelector('.deck-label h2').textContent;
  modal.innerHTML=heading+'<div class="deck-scroll" tabindex="0" role="region" aria-labelledby="menuHeading">'+content+'</div>';
  const pane=modal.lastElementChild;
  // Buying, equipping or selecting an exchange item redraws the same page.
  if(top&&modal.querySelector('.deck-label h2').textContent===previousTitle)pane.scrollTop=top;
  return pane;
}

function exclusiveBuildMarkup(compact=false){
  const form=dashForms[core.id];
  if(!form)return '';
  const count=equippedExclusives().size;
  const next=form.tiers.find(t=>count<t.enhance);
  const step=(at,text)=>`<span class="tier-step ${count>=at?'earned':''}"><i>${at}</i>${text}</span>`;
  const stages=form.tiers.map(t=>{
    const state=count>=t.enhance?'enhanced':count>=t.at?'active':'locked';
    return `<span class="ability-tier ${state} ${(next||form.tiers[2])===t?'focus':''}">
      <strong><i>${t.key}</i> ${t.name}</strong>
      ${step(t.at,t.base)}${step(t.enhance,t.boost)}
    </span>`;
  }).join('');
  const goal=next?'NEXT · '+next.key+' AT '+(count<next.at?next.at:next.enhance):'ALL ENHANCED';
  if(compact){
    const goal=next?`${count<next.at?'Unlock':'Improve'} ${next.name} at ${count<next.at?next.at:next.enhance}`:'All bonuses unlocked';
    return `<details class="perk-roadmap" style="--dash-ink:${form.color}">
      <summary><strong>${count} / 11 exclusive perks</strong><span>${goal}</span></summary>
      <div class="exclusive-build">${stages}</div>
    </details>`;
  }
  return `<span class="exclusive-build" style="--dash-ink:${form.color}">
    <span class="exclusive-progress"><b>${count}/11 EXCLUSIVE PERKS</b>
    <span aria-hidden="true">${Array.from({length:11},(_,i)=>'<i class="'+(i<count?'lit':'')+'"></i>').join('')}</span>
    <b>${goal}</b></span>${stages}</span>`;
}

function runReport(){
  const totals=player?.runDamage||{};
  const labels=['Basic','Abilities','Reactions','Summons','Weapon','Companion'];
  const total=labels.reduce((n,k)=>n+(totals[k]||0),0);
  if(!total)return '<section class="run-report"><strong>DAMAGE · 0</strong></section>';
  const rows=labels.map(k=>{
    const value=totals[k]||0;
    return '<span>'+(k==='Basic'?'Basic Attack':k==='Weapon'?'Void Weapon':k)+'<b>'+metricFormat.format(Math.round(value))+'</b><i style="width:'+100*value/total+'%"></i></span>';
  }).join('');
  return '<section class="run-report"><strong>DAMAGE · '+metricFormat.format(Math.round(total))+'</strong><div>'+rows+'</div></section>';
}

function pathSummary(){
  const spec=ascensions[core.id];
  const path=spec.paths.find(([name])=>name===player.path);
  const weapon=getVoidWeaponBonuses(saveData,core.id);
  const lines=[path?(spec.pathLabels?.[path[0]]??path[0]):'Path at LV 10',equippedExclusives().size+'/11 exclusive perks'];
  if(weapon.signaturePassive)lines.push(weapon.weapon.name+' R'+weapon.refinementLevel);
  if(player.ascension>=20)lines.push(spec.final[0]);
  return lines.join(' · ');
}

function showModal(eyebrow,title,desc,choices){
  dismissTooltips();
  $('overlay').classList.remove('hidden','closing');
  const m=$('modal');
  const upgrade=/CHOOSE A PERK|EVOLUTION/i.test(title+' '+eyebrow);
  const numbered=upgrade&&choices.length>1;
  const nextCount=numbered&&core?equippedExclusives().size+1:0;
  const unlock=nextCount&&dashForms[core.id]?.tiers.find(t=>t.at===nextCount||t.enhance===nextCount);
  const reward=unlock?(unlock.at===nextCount?'UNLOCK ':'ENHANCE ')+unlock.key:'EXCLUSIVE';
  m.className='modal choice-modal'+(upgrade?' upgrade-modal':'');
  renderDeck(menuHeading(eyebrow,title,upgrade?'star':null),
  (['SIGNAL LOST','ESCORT DESTROYED','SECTOR CLEARED','CAMPAIGN COMPLETE'].includes(eyebrow)?runReport():'')+
  (desc?.startsWith('<details')?desc:desc?`<p class="choice-summary">${desc}</p>`:'')+
  '<div class="choices">'+choices.map((item,i)=>{
    const rare=PERK_RARITY[String(item.title||'').trim().toUpperCase()]==='rare';
    const symbol=item.evolution?evolutionIcon(item.evolution.core,item.evolution.level/5-1,item.glyph):perkIcon(item.glyph||'✦',item.title);
    const limit=upgrade&&!item.evolution?PERK_MAX_RANK[item.title]:0;
    const unique=limit&&perkOwner(item.title)===core?.id;
    const tag=unique?'<em class="exclusive-tag">'+(perkRank(item.title)?'RANK UP':reward)+'</em>':'';
    const nextRank=limit>1?`<em class="perk-rank">Rank ${Math.min(limit,perkRank(item.title)+1)} / ${limit}</em>`:'';
    const label=unique?item.title.replace(/^[^:]+: /,''):item.title;
    const detail=String(item.desc||'').replace(/^RARE ·\s*/,'').replace(/\bhull\b/gi,'HP').replace(/\barmor\b/gi,'DEF');
    const effect=upgrade?highlightEffectNumbers(detail):detail;
    const follow=item.pathBonus?`<em class="path-bonus"><span>${item.bonusActive?'Also active now':'At level 15'}</span>${highlightEffectNumbers(item.pathBonus)}</em>`:'';
    return `<button style="--pick:${item.color||'#72f6ff'}" class="choice ${rare?'rare-choice':''}" data-i="${i}" ${numbered?'aria-keyshortcuts="'+(i+1)+'"':''}>
    <span class="orb" style="color:${item.color||'#72f6ff'}">${symbol}</span>
    <span class="choice-copy"><b>${label}</b>${nextRank||tag||rare?`<span class="perk-tags">${nextRank}${tag}${rare?'<em class="rare-tag">Rare</em>':''}</span>`:''}${detail?'<small>'+effect+follow+'</small>':''}</span>
    ${numbered?'<kbd>'+(i+1)+'</kbd>':''}</button>`;
  }).join('')+'</div>');
  m.querySelectorAll('[data-i]').forEach((b,i)=>b.onclick=()=>{sfx('ui');choices[i].action()});
}

function confirmInGame(title,desc,confirmTitle,onConfirm,onCancel,cancelTitle='CANCEL'){
  showModal('CONFIRM',title,desc,[
    {glyph:'⚠',color:'#ffe38a',title:confirmTitle,action:onConfirm},
    {glyph:'↩',color:'#72f6ff',title:cancelTitle,action:onCancel}
  ]);
  const cancel=$('modal').querySelector('[data-i="1"]');
  cancel.classList.add('cancel-action');
  cancel.focus({preventScroll:true});
}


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

function resumeCampaign(){
  const checkpoint=saveData.campaignCheckpoint;
  if(!checkpoint)return showWorldSelect();
  currentWorld=Math.max(0,Math.min(worlds.length-1,Number(checkpoint.world)||0));
  saveData.lastWorld=currentWorld;
  persist();
  const saved=checkpoint.runState;
  loadSectorGraphics(currentWorld,world().name,()=>{run++;start(true);},saved?.coreId,evolutionTier(saved?.coreId,saved?.player));
}

function latestPatchId(){
  const {version,date,title}=PATCH_NOTES[0];
  return [version,date,title].join('|');
}

function showMainMenu(){
  clearToast();
  hoveredWorldPreview=null;
  state='start';
  syncScreenGraphics();
  $('phase').textContent='CAMPAIGN MENU';
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal'), checkpoint=saveData.campaignCheckpoint;
  const unread=saveData.lastPatchRead!==latestPatchId();
  const savedId=checkpoint?.runState?.coreId;
  const resumeIcon=coreMedia.art?.has(savedId)
    ?`<i aria-hidden="true" class="roster-still" style="background-image:url('${codexDemoUrl(savedId+'-forms','webp')}')"></i>`
    :menuIcon('play');
  modal.className='modal main-menu-modal';
  modal.innerHTML=`
  <div class="launch-menu">
   <div class="launch-kicker">${developerMode?'DEV MODE':'A COSMIC ROGUELIKE'}</div>
   <h2 aria-label="Void Protocol">${titleMark}</h2>
   <div class="launch-progress">
    <span><b>${saveData.unlockedWorlds} / ${worlds.length}</b> SECTORS</span>
    <i class="launch-sectors" aria-hidden="true">${worlds.map((_,i)=>'<i class="'+(i<saveData.unlockedWorlds?'open':'')+'"></i>').join('')}</i>
    <span><b>${saveData.totalRuns}</b> ${saveData.totalRuns===1?'RUN':'RUNS'}</span>
   </div>
   <nav class="launch-actions" aria-label="Main menu">
    ${checkpoint?`<button class="launch-primary" id="resumeCampaign">${resumeIcon}<span>RESUME RUN<small>SECTOR ${Number(checkpoint.world)+1} · ROOM ${Number(checkpoint.room)}</small></span>${menuIcon('arrow')}</button>`:''}
    <button class="${checkpoint?'launch-new':'launch-primary'}" id="startCampaign">${menuIcon('play')}${checkpoint?'CAMPAIGN MAP':'START CAMPAIGN'}${menuIcon('arrow')}</button>
    <button id="startSurvival" class="launch-endless">${icon('skull','☠')}<span>SURVIVAL</span><small>${survivalData.checkpoint?'RESUME · '+clockText(survivalData.checkpoint.time):'ENDLESS'}</small>${menuIcon('arrow')}</button>
    <button id="startTraining" title="Basic Training and Core Training">${icon("target","⌖")}TRAINING</button>
    <button id="openCoreUpgrade">${menuIcon('shop')}VOID SHOP</button>
    <button id="openUnifiedCodex">${menuIcon('codex')}CODEX</button>
    <button type="button" id="openPatchNotes"${unread?' data-unread aria-label="Patch notes, new updates"':''}>${icon('clock','◷')}PATCH NOTES</button>
    <button id="openSettings">${menuIcon('settings')}SETTINGS</button>
    <button id="openCredits">${menuIcon('credits')}CREDITS</button>
   </nav>
   <div class="launch-footer"><span>Progress saves in this browser</span><span>BETA v${GAME_VERSION}</span></div>
  </div>`;
  $('overlay').scrollTop=0;
  $('startCampaign').onclick=showWorldSelect;
  $('startSurvival').onclick=()=>showSurvivalMenu();
  $('startTraining').onclick=startTraining;
  if(checkpoint)$('resumeCampaign').onclick=resumeCampaign;
  $('openCoreUpgrade').onclick=()=>showCoreUpgradeSystem(showMainMenu);
  const codex=$('openUnifiedCodex');
  codex.onclick=()=>showUnifiedCodex();
  $('openPatchNotes').onclick=showPatchNotes;
  $('openCredits').onclick=showCredits;
  $('openSettings').onclick=()=>showSettings('start');
}


// The shop and the field use the same item names and rarity colors.
function deliveryItem(reward){
  if(reward.type==='weapon')return getVoidWeapon(reward.weaponId);
  if(reward.type==='companion')return getCompanion(reward.companionId);
  return null;
}

const deliveryTints={
  course:'#fff0bc',other:'#ffda81',legendary:'#ffda81',signature:'#ffda81',companion:'#ffda81',
  unique:'#c398ff',rare:'#73d7ff',shards:'#ffa7d8',fragments:'#84eccf'
};

function deliveryColor(reward){
  if(reward.type==='core-shards')return deliveryTints.shards;
  return deliveryTints[reward.rarity || deliveryItem(reward)?.rarity] || deliveryTints.fragments;
}

function shopBalance(){
  return `<div class="supply-wallet">${icon('fragments','✦')}<span>NEXUS FRAGMENTS</span>
    <strong>${saveData.coreCurrency.toLocaleString('en-US')}</strong></div>`;
}

function shopUpgradeCards(){
  return coreUpgradeDefs.map(d=>{
    const rank=coreUpgradeRank(null,d.id),cost=developerMode?0:coreUpgradeCost(d,rank),max=rank>=d.max;
    return `<article class="supply-upgrade">
      <div>${perkIcon(d.glyph,d.name)}<strong>${d.name}</strong></div>
      <span>${d.desc}</span><label>RANK ${rank} / ${d.max}
        <progress aria-label="${d.name} rank" value="${rank}" max="${d.max}"></progress>
      </label>
      <button type="button" data-upgrade="${d.id}" class="supply-action"
        ${max||saveData.coreCurrency<cost?'disabled':''}>${max?'MAX RANK':developerMode?'UPGRADE · FREE':'UPGRADE · '+cost+' '+icon('fragments','✦')}</button>
    </article>`;
  }).join('');
}

function pullButton(count){
  const cost=deliveryCost[count],multi=count===10;
  return `<button type="button" class="supply-action ${multi?'multi':''}"
    id="${multi?'buyMysteryTen':'buyMysteryOne'}" ${!developerMode&&saveData.coreCurrency<cost?'disabled':''}>
    ${multi&&!developerMode?'<span class="saving">10% OFF</span>':''}
    <strong>PULL ×${count}</strong><span>${developerMode?'FREE':icon('fragments','✦')+' '+cost.toLocaleString('en-US')}</span>
  </button>`;
}

function courseRing(item,charged){
  return `<span class="course-ring${charged?' charged':''}" aria-hidden="true">
    ${item?itemIcon(item):'<span class="course-plus">+</span>'}
  </span>`;
}

function deliveryCourseButton(){
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const charged=target&&course.guaranteed;
  const status=!target?'Pick a Legendary weapon or companion':
    charged?'Guaranteed on your next Legendary':'50% chance on your next Legendary';
  return `<button type="button" id="openDeliveryCourse" class="course-button${charged?' charged':''}">
    ${courseRing(target,charged)}
    <span><strong>${target?target.name:'Chart course'}</strong><small>${status}</small></span>
    <b>${target?'Change':'Select'} ›</b>
  </button>`;
}

function coursePicker(){
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const charged=target&&course.guaranteed;
  function options(items){
    return items.map(item=>{
      const selected=item===target;
      const kind=companions.some(c=>c.id===item.id)?'Companion':item.category==='signature'?'Signature':'Void Weapon';
      return `<button type="button" class="course-choice" data-course="${item.id}"
        style="--tint:${item.color||'#ffda81'}" aria-pressed="${selected}">
        ${courseRing(item,selected&&charged)}
        <span><small>${selected?(charged?'Guaranteed':'Selected'):kind}</small><strong>${item.name}</strong></span>
      </button>`;
    }).join('');
  }
  return `<section class="course-picker" aria-labelledby="courseTitle">
    <div class="course-heading"><h3 id="courseTitle">Chart course</h3>
      ${target?'<button type="button" id="clearCourse">Clear course</button>':''}
    </div>
    <p>Your next Legendary has a 50% chance to be your pick. If you get a different Legendary, your following Legendary will be your pick. After you get it, the chance returns to 50%.</p>
    <div class="course-note">${charged?'Your next Legendary is guaranteed. You can still change your pick.':'Changing your pick keeps your progress.'}</div>
    <h4>Void Weapons</h4><div class="course-grid">${options(courseItems.filter(i=>!companions.some(c=>c.id===i.id)))}</div>
    <h4>Companions</h4><div class="course-grid">${options(courseItems.filter(i=>companions.some(c=>c.id===i.id)))}</div>
  </section>`;
}

function openDeliveryCourse(modal,render){
  const content=modal.querySelector('.supply-content');
  content.innerHTML=coursePicker();
  content.scrollTop=0;
  const close=()=>{
    render();
    $('openDeliveryCourse').focus();
  };
  const back=$('coreUpgradeBack');
  back.setAttribute('aria-label','Back to Mystery Deliveries');
  back.onclick=close;
  function choose(id){
    saveData.deliveryCourse=chartCourse(saveData.deliveryCourse,id);
    persist();
    sfx('ui');
    close();
  }
  for(const button of content.querySelectorAll('[data-course]')){
    button.onclick=()=>choose(button.dataset.course);
  }
  const clear=$('clearCourse');
  if(clear)clear.onclick=()=>{
    if(!saveData.deliveryCourse.guaranteed)return choose(null);
    confirmInGame('CLEAR COURSE?','You’ll lose your guarantee. To keep it, choose another item instead.',
      'CLEAR COURSE',()=>choose(null),close,'KEEP COURSE');
  };
  back.focus({preventScroll:true});
}

function universalShardIcon(){
  return '<img src="assets/universal-shard.png" class="universal-shard" alt="">';
}

function inventoryPanel(){
  const tabs=['Void weapons','Companions','Resources'];
  const items=(list,owned)=>{
    const entries=list.filter(item=>owned?.[item.id]);
    if(!entries.length)return '<div class="stock-empty"><strong>No '+(list===voidWeapons?'weapons':'companions')+' yet</strong><button type="button" class="stock-browse">Mystery Deliveries →</button></div>';
    return `<div class="stock-layout">
      <div class="stock-grid">${entries.map((item,i)=>`
        <button type="button" data-stock="${item.id}" style="--tone:${deliveryTints[item.rarity]}"
          aria-label="${item.name}, ${item.rarity}, ×${owned[item.id]}" aria-pressed="${i===0}" title="${item.name}">
          ${itemIcon(item)}<span>×${owned[item.id]}</span>
        </button>`).join('')}
      </div>
      <aside aria-live="polite">${stockDetail(entries[0],owned[entries[0].id])}</aside>
    </div>`;
  };
  const count=(list,owned)=>list.filter(item=>owned?.[item.id]).length+' / '+list.length;
  const resources=`<div class="resource-grid">
    <article style="--tone:${deliveryTints.fragments}">
      <div class="resource-art">${icon('fragments','✦')}</div>
      <div><strong>Nexus Fragments</strong><b>${saveData.coreCurrency.toLocaleString('en-US')}</b></div>
      <div>Buy Mystery Deliveries or upgrade all your cores.</div>
    </article>
    <article style="--tone:${deliveryTints.shards}">
      <div class="resource-art">${universalShardIcon()}</div>
      <div><strong>Universal Shards</strong><b>${saveData.coreShards.toLocaleString('en-US')}</b></div>
      <div>Choose a core and rank it up to start each run at a higher evolution.</div>
      <div class="shard-odds">Shards per drop<div>${shardWeights.map((chance,i)=>`<span>×${i+1}<b>${chance}%</b></span>`).join('')}</div></div>
    </article>
  </div>`;
  const counts=[count(voidWeapons,saveData.voidWeaponInventory),count(companions,saveData.companionInventory),'Balances'];
  const panels=[items(voidWeapons,saveData.voidWeaponInventory),items(companions,saveData.companionInventory),resources];
  return `<section class="inventory-stock">
    <div class="stock-tabs" role="tablist" aria-label="Inventory categories">
      ${tabs.map((label,i)=>`<button type="button" role="tab" id="stockTab${i}" aria-controls="stockPanel${i}"
        aria-selected="${i===0}" tabindex="${i===0?0:-1}">${label}<span>${counts[i]}</span></button>`).join('')}
    </div>
    ${panels.map((html,i)=>`<section role="tabpanel" id="stockPanel${i}" aria-labelledby="stockTab${i}" ${i?'hidden':''}>${html}</section>`).join('')}
  </section>`;
}

function stockDetail(item,amount){
  const equipped=item.role?(saveData.equippedCompanionId===item.id?'Equipped':''):
    cores.filter(c=>saveData.equippedVoidWeapons?.[c.id]===item.id).map(c=>'Equipped by '+c.name).join(', ');
  const detail=item.epithet||item.description;
  const info=item.role?item.role.join(' · '):('Refinement '+(saveData.voidWeaponRefinements?.[item.id]||1)+' / '+MAX_VOID_WEAPON_REFINEMENT);
  return `<div class="stock-detail" style="--tone:${deliveryTints[item.rarity]}">
    <div class="stock-art">${itemIcon(item)}</div>
    <div><strong>${item.name}</strong>
      <div class="stock-meta">${item.rarity} · ×${amount} owned</div>
      <div>${detail}</div><div>${info}</div>
      ${equipped?`<div class="stock-equipped">✓ ${equipped}</div>`:''}
    </div>
  </div>`;
}

function bindInventory(modal){
  for(const button of modal.querySelectorAll('.stock-browse')){
    button.onclick=()=>modal.querySelector('[data-shop-tab="boxes"]').click();
  }
  const tabs=[...modal.querySelectorAll('.stock-tabs button')];
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>{
      tabs.forEach(button=>{
        const active=button===tab;
        button.setAttribute('aria-selected',String(active));
        button.tabIndex=active?0:-1;
        $(button.getAttribute('aria-controls')).hidden=!active;
      });
      modal.querySelector('.supply-content').scrollTop=0;
    };
    tab.onkeydown=event=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      tabs[next].click();
      tabs[next].focus();
    };
  });
  for(const slot of modal.querySelectorAll('[data-stock]')){
    slot.onclick=()=>{
      const layout=slot.closest('.stock-layout');
      layout.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      slot.setAttribute('aria-pressed','true');
      const id=slot.dataset.stock;
      const item=voidWeapons.find(w=>w.id===id)||companions.find(c=>c.id===id);
      layout.querySelector('aside').innerHTML=stockDetail(item,saveData.voidWeaponInventory[id]||saveData.companionInventory[id]);
    };
  }

}

function deliveryPanel(){
  const pity=saveData.voidWeaponPity||0,remaining=pityLimit-pity;
  const target=courseTarget(saveData.deliveryCourse);
  const guaranteed=target?'Legendary reward':saveData.voidWeaponNextLegendarySignature?'Signature weapon':remaining===1?'Legendary weapon':'Legendary reward';
  const rates=deliveryRates(saveData).map(([tier,label,rate])=>
    `<div style="--rarity:${deliveryTints[tier]}"><dt>${tier==='shards'?universalShardIcon():''}${label}</dt><dd>${rate}%</dd></div>`).join('');
  return `<div class="supply-body">
    <section class="supply-preview" aria-label="Legendary reward preview">
      <div id="supplyDisplay" aria-live="polite"></div>
      <button type="button" class="supply-arrow" id="supplyPrev" aria-label="Previous reward preview">‹</button>
      <button type="button" class="supply-arrow" id="supplyNext" aria-label="Next reward preview">›</button>
    </section>
    <section class="supply-panel">
      <div class="supply-eyebrow">${target?'CHART COURSE · '+(saveData.deliveryCourse.guaranteed?'GUARANTEED':'ACTIVE'):'LEGENDARY REWARDS'}</div>
      <h3>Mystery Delivery</h3>
      ${deliveryCourseButton()}
      <div class="supply-guarantee">
        <div><span id="pullStatus" role="status">${guaranteed} within <strong>${remaining}</strong> ${remaining===1?'pull':'pulls'}</span>
          <span>${pity} / ${pityLimit}</span></div>
        <progress aria-label="Pulls toward the next guaranteed reward" value="${pity}" max="${pityLimit}"></progress>
      </div>
      <div class="supply-rates"><div class="supply-caption">NEXT PULL ODDS</div><dl>${rates}</dl></div>
      <div class="supply-actions">${pullButton(1)}${pullButton(10)}</div>
      ${!developerMode&&saveData.coreCurrency<deliveryCost[1]?`<div class="pull-shortfall">Need ${deliveryCost[1]-saveData.coreCurrency} more fragments to pull</div>`:''}
    </section>
  </div>`;
}

function setupDeliveryPreview(modal){
  const preview=$('supplyDisplay');
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const pool=deliveryPreview(saveData);
  let index=target?pool.indexOf(target):Math.max(0,pool.findIndex(item=>item.id==='prism-paradox'));
  function show(step){
    if(step)sfx('ui');
    index=(index+step+pool.length)%pool.length;
    const item=pool[index],isCompanion=companions.some(c=>c.id===item.id);
    const category=isCompanion?'COMPANION':item.category==='signature'?'SIGNATURE WEAPON':'VOID WEAPON';
    const satellite=(side,offset)=>pool.length===1?'':`<div class="supply-satellite ${side}">${itemIcon(pool[(index+offset+pool.length)%pool.length])}</div>`;
    preview.style.setProperty('--tint',item.color||'#c598ff');
    const charged=item===target&&course.guaranteed;
    const position=charged?'GUARANTEED':item===target?'CHARTED':`PREVIEW ${String(index+1).padStart(2,'0')} / ${pool.length}`;
    preview.innerHTML=`<div class="supply-sky${charged?' charged':''}" aria-hidden="true">
      <div class="supply-orbit"><i></i><i></i><i></i><i></i></div>
      <div class="supply-arc"></div><div class="supply-arc cross"></div>
      ${satellite('left',-1)}${satellite('right',1)}
      <div class="supply-prize">${itemIcon(item)}</div>
    </div>
    <div class="supply-name"><div class="supply-stars">★★★★★</div>
      <strong>${item.name}</strong>
      <span>${category} &nbsp; / &nbsp; ${position}</span>
    </div>`;
  }
  show(0);
  for(const [id,step] of [['supplyPrev',-1],['supplyNext',1]]){
    const arrow=modal.querySelector('#'+id);
    if(pool.length===1)arrow.remove();
    else arrow.onclick=()=>show(step);
  }
}

function showCoreUpgradeSystem(back=showMainMenu,initialTab='boxes'){
  let tab=initialTab;
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  function render(){
    state='voidShop';
    modal.className='modal core-gallery supply-screen';
    const button=(id,text)=>`<button type="button" data-shop-tab="${id}" ${tab===id?'aria-current="page"':''}>${text}</button>`;
    modal.innerHTML=`<div class="supply-shell">
      <div class="supply-header">
        <button type="button" id="coreUpgradeBack" class="gallery-back" aria-label="Back to main menu">←</button>
        <h2 id="menuHeading">VOID SHOP</h2>
        <nav aria-label="Void Shop">${button('boxes','Mystery Deliveries')}${button('upgrades','Upgrades')}${button('inventory','Inventory')}</nav>
        ${shopBalance()}
      </div>
      <div class="supply-content">${tab==='inventory'?inventoryPanel():tab==='boxes'?deliveryPanel():'<div class="upgrade-intro">Permanent upgrades apply to every core on your next run.</div><section class="supply-upgrades" aria-label="Permanent upgrades for all cores on future runs">'+shopUpgradeCards()+'</section>'}</div>
    </div>`;
    $('coreUpgradeBack').onclick=back;
    for(const element of modal.querySelectorAll('[data-shop-tab]')){
      element.onclick=()=>{
        sfx('ui');
        tab=element.dataset.shopTab;
        render();
        modal.querySelector('[aria-current="page"]').focus({preventScroll:true});
      };
    }
    if(tab==='inventory')return bindInventory(modal);
    if(tab==='upgrades'){
      for(const b of modal.querySelectorAll('[data-upgrade]')){
        b.onclick=()=>{
          const d=coreUpgradeDefs.find(def=>def.id===b.dataset.upgrade);
          const rank=coreUpgradeRank(null,d.id),cost=developerMode?0:coreUpgradeCost(d,rank);
          if(rank>=d.max || saveData.coreCurrency<cost)return;
          const scroll=modal.querySelector('.supply-content').scrollTop;
          saveData.coreCurrency-=cost;
          saveData.coreUpgrades[d.id]=rank+1;
          persist();
          sfx('forge');
          render();
          modal.querySelector('.supply-content').scrollTop=scroll;
          modal.querySelector('[data-upgrade="'+d.id+'"]').focus({preventScroll:true});
        };
      }
      return;
    }
    setupDeliveryPreview(modal);
    $('openDeliveryCourse').onclick=()=>openDeliveryCourse(modal,render);
    const buy=count=>{
      if(state!=='voidShop')return;
      if(developerMode){
        const rewards=buyDeveloperDeliveries(count);
        if(!rewards){
          $('pullStatus').textContent='Pull canceled. Couldn’t save your rewards.';
          sfx('unavailable');
          return;
        }
        showDeliveryResults(rewards,render);
        return;
      }
      const purchase=buyDeliveries(saveData,count);
      if(!purchase)return;
      if(!writeProfile(purchase.saveData)){
        $('pullStatus').textContent='Pull canceled. Couldn’t save your rewards.';
        return;
      }
      saveData=purchase.saveData;
      showDeliveryResults(purchase.rewards,render);
    };
    $('buyMysteryOne').onclick=()=>buy(1);
    $('buyMysteryTen').onclick=()=>buy(10);
  }
  render();
}

function deliveryCard(reward,index){
  const item=deliveryItem(reward);
  const shard=reward.type==='core-shards';
  const name=shard?'Universal Shards':item?.name||'Nexus Fragments';
  const art=shard?universalShardIcon():
    item?itemIcon(item):icon('fragments','✦');
  const stars={legendary:5,unique:4,rare:3}[reward.rarity];
  const kind=reward.type==='companion'?'COMPANION':'VOID WEAPON';
  const detail=shard?'RANK UP MATERIAL':reward.courseResult==='guaranteed'?'GUARANTEED':
    item?reward.rarity.toUpperCase()+' '+kind:'+'+reward.amount+' FRAGMENTS';
  return `<article class="supply-card" data-tier="${shard?'shards':reward.rarity||'fragments'}" style="--rarity:${deliveryColor(reward)};--order:${index}">
    ${reward.isNew?'<span class="supply-new">NEW</span>':''}
    <div class="supply-item">${art}</div>
    <div class="supply-stars">${shard?'×'+reward.amount:item?'★'.repeat(stars):'◆'}</div>
    <strong>${name}</strong><span>${detail}</span>
    ${reward.convertedFragments?'<em>Converted to '+reward.convertedFragments+' Nexus Fragments</em>':''}
  </article>`;
}

function showDeliveryResults(rewards,onDone){
  state='voidWeaponDelivery';
  const modal=$('modal'),single=rewards.length===1;
  const highest=['legendary','unique','rare'].find(t=>rewards.some(r=>r.rarity===t))||'fragments';
  const color=deliveryTints[highest];
  let timer,revealed=false;
  function reveal(){
    clearTimeout(timer);
    if(revealed||state!=='voidWeaponDelivery')return;
    revealed=true;
    // One cue for the best reward, even on a skipped ten-pull.
    sfx(highest==='fragments'?'purchase':'supply_'+highest);
    modal.innerHTML=`<section class="supply-shell supply-results" style="--rarity:${color}">
      <div class="supply-header"><h2 id="menuHeading">DELIVERY RECEIVED</h2>${shopBalance()}</div>
      <div class="supply-content">
        <div class="supply-grid ${single?'single':''}">${rewards.map(deliveryCard).join('')}</div>
      </div>
      <button type="button" class="supply-action multi cancel-action" id="voidTenPullAction">CONTINUE</button>
    </section>`;
    $('voidTenPullAction').onclick=onDone;
    $('voidTenPullAction').focus({preventScroll:true});
  }
  if(reducedMotion.matches){reveal();return;}
  sfx('supply_scan');
  const trails=Array.from({length:single?1:10},(_,i)=>
    `<i style="--angle:${36*i-40}deg;--order:${i};--trail:${deliveryColor(rewards[i])}"></i>`).join('');
  modal.innerHTML=`<section class="supply-warp" style="--rarity:${color}">
    <h2 id="menuHeading">MYSTERY DELIVERY</h2>
    <div aria-hidden="true">
      <div class="supply-orbit"></div>
      <svg class="delivery-gate" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
        <circle r="93" stroke-dasharray="1 3.058" stroke-width="3"/>
        <circle r="84" stroke-dasharray="58 8" stroke-width=".6"/>
        <path d="M0 -90 90 0 0 90 -90 0Z M-53 -53H53V53H-53Z" stroke-width=".45"/>
        <circle r="53" stroke-dasharray="72 11.25" stroke-width="2"/>
        <path fill="currentColor" d="M0 -96 5 -84 0 -72 -5 -84Z M96 0 84 5 72 0 84 -5Z M0 96 5 84 0 72 -5 84Z M-96 0 -84 5 -72 0 -84 -5Z"/>
      </svg>
      ${trails}<b>✦</b>
    </div>
    <button type="button" class="supply-action cancel-action" id="skipDelivery">SKIP ›</button>
  </section>`;
  const skip=$('skipDelivery');
  skip.onclick=reveal;
  skip.focus({preventScroll:true});
  timer=setTimeout(()=>{if(skip.isConnected)reveal();},1350);
}


function showPatchNotes(){
  state='patchNotes';
  $('phase').textContent='PATCH NOTES';
  const overlay=$('overlay'),modal=$('modal');
  overlay.classList.remove('hidden','closing');
  modal.className='modal patch-notes-modal';
  const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  // Notes are plain text from the bundled changelog, never executable markup.
  const text=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const entries=PATCH_NOTES.map(({version,date,title,changes},index)=>`
  <details class="patch-entry"${index===0?' open':''}>
   <summary tabindex="0">
    <span class="patch-meta">
     ${index===0?'<strong>LATEST</strong>':''}
     <span>v${version}</span>
     <time datetime="${date}">${dateFormat.format(new Date(date))}</time>
    </span>
    <span class="patch-title">${text(title)}</span>
   </summary>
   <ul>${changes.map(change=>'<li>'+text(change)+'</li>').join('')}</ul>
  </details>`).join('');
  renderDeck(menuHeading('BETA v'+GAME_VERSION,'PATCH NOTES','clock','patchNotesBack','main menu'),
  '<div class="patch-history">'+entries+'</div>');
  overlay.scrollTop=modal.scrollTop=0;
  $('patchNotesBack').onclick=()=>{
    showMainMenu();
    $('openPatchNotes').focus();
  };
  $('patchNotesBack').focus({preventScroll:true});
  if(saveData.lastPatchRead!==latestPatchId()){
    saveData.lastPatchRead=latestPatchId();
    persist();
  }
}


function showUnifiedCodex(tab='cores'){
  stopCodexVideo();
  if(tab==='cores')showCoreCodex();
  else if(tab==='weapons')showVoidWeaponCodex();
  else if(tab==='companions')showCompanionCodex();
  else if(tab==='enemies')showFieldGuide();
  else if(tab==='story')showStoryArchive();
  else showPerkCodex();
}

function addUnifiedCodexTabs(active){
  const modal=$('modal');
  if(!modal)return;
  modal.classList.add('unified-codex-modal');
  modal.querySelectorAll('.world-holo-back').forEach(button=>button.remove());
  const sections=['cores','perks','weapons','companions','enemies','story'];
  const tabs='<nav class="unified-codex-tabs" aria-label="Codex sections">'+sections.map(key=>
    `<button type="button" data-unified-codex-tab="${key}" ${active===key?'aria-current="page"':''}>${key.toUpperCase()}</button>`
  ).join('')+'</nav>';
  modal.insertAdjacentHTML('afterbegin',tabs);
  let content=modal.querySelector('.unified-codex-content');
  if(!content){
    content=document.createElement('div');
    content.className='unified-codex-content';
    const children=Array.from(modal.children).filter(child=>!child.matches('.unified-codex-tabs'));
    children.forEach(child=>content.appendChild(child));
    modal.appendChild(content);
  }
  modal.querySelectorAll('[data-unified-codex-tab]').forEach(button=>{
    const key=button.dataset.unifiedCodexTab;
    button.onclick=key===active?()=>{
      content.scrollTop=0;
      for(const pane of content.querySelectorAll('.guide-body,.guide-reading,.guide-milestones,.archive-scroll,.registry-details,.record-copy'))pane.scrollTop=0;
    }:()=>showUnifiedCodex(key);
  });
  const archiveNav=content.querySelector('.archive-nav');
  if(archiveNav)archiveNav.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const enabled=[...archiveNav.querySelectorAll('button:enabled')];
    const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!delta||!enabled.includes(e.target))return;
    e.preventDefault();
    const next=enabled[(enabled.indexOf(e.target)+delta+enabled.length)%enabled.length];
    next.focus({preventScroll:true});
    next.click();
  };
  if(active==='perks')bindPerkBook(content);
  if(active==='weapons'||active==='companions'||active==='enemies')bindRegistry(content);
  const tabsNode=modal.querySelector('.unified-codex-tabs');
  tabsNode.insertAdjacentHTML('afterbegin','<button type="button" class="unified-codex-back" aria-label="Back to main menu">←</button>');
  tabsNode.querySelector('.unified-codex-back').onclick=()=>{stopCodexVideo();showMainMenu();};
}

function showCredits(){
  state='credits';
  $('overlay').classList.remove('hidden','closing');
  $('modal').className='modal credits-modal';
  sfx('portal');
  renderDeck(menuHeading('VOID PROTOCOL','CREDITS','credits','creditsBack','main menu'),`<div class="credits-list"><section class="credits-card"><span class="credits-symbol">✦</span><h3>GAME DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌘</span><h3>PROGRAMMING &amp; ENGINEERING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">◈</span><h3>GAMEPLAY &amp; SYSTEMS</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">✧</span><h3>ART DIRECTION &amp; VISUAL DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">♫</span><h3>AUDIO &amp; SOUND DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">▤</span><h3>STORY &amp; WORLD BUILDING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⚙</span><h3>UI/UX DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌁</span><h3>TESTING &amp; QUALITY ASSURANCE</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">∞</span><h3>PRODUCTION</h3><p>thaykhangne</p></section><section class="credits-card credits-inspired-secret" title="CLASSIFIED · DOUBLE-CLICK TO DECRYPT"><span class="credits-symbol">✧</span><h3>INSPIRED BY</h3><p>A certain company, iykyk.</p></section><section class="credits-card"><span class="credits-symbol">🐾</span><h3>CHIEF NAP OFFICER</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐈</span><h3>PAWDUCTIVITY CONSULTANT</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐟</span><h3>QUALITY ASSURANCE · TREATS</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🌙</span><h3>LATE-NIGHT SUPERVISION</h3><p>Mr. Fox</p></section></div>`);
  $('modal').querySelectorAll('.credits-card').forEach((card,index)=>{
    card.style.setProperty('--credit-index',index);
    card.addEventListener('pointerenter',()=>sfx('ui'),{passive:true})
  });
  const inspiredSecret=$('modal').querySelector('.credits-inspired-secret');
  let secretClicks=0;
  let secretClickTimer=null;
  if(inspiredSecret){
    inspiredSecret.addEventListener('dblclick',()=>{
      sfx('ultimate');
      const popup=document.createElement('div');
      popup.className='credits-easter-egg-backdrop';
      popup.style.cssText='position:fixed!important;inset:0!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:16px!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:auto!important;z-index:2147483647!important;transform:none!important';
      popup.innerHTML=`<section class="credits-easter-egg" role="dialog" aria-modal="true" aria-labelledby="vcorpRoastTitle"><div class="credits-easter-egg-tag">UNAUTHORIZED TRANSMISSION · V-CORP</div><h3 id="vcorpRoastTitle">TO V-CORP MANAGEMENT</h3><p>You cut the night shift. The black hole kept its hours.</p><p>You sent me to close Singularities. One of them had teeth.</p><p>I.G.P.A. has itemised the bite marks. Please find our invoice attached.</p><p class="credits-easter-egg-signoff">TRANSMISSION ENDS · NO EXECUTIVE SUMMARY PROVIDED</p><button type="button" class="btn" data-dismiss-vcorp>CLOSE CHANNEL</button></section>`;
      document.body.appendChild(popup);
      const close=()=>{popup.remove();document.removeEventListener('keydown',onKey);sfx('ui')};
      popup.querySelector('[data-dismiss-vcorp]').onclick=close;
      popup.addEventListener('click',event=>{if(event.target===popup)close()});
      const onKey=event=>{
        if(event.key==='Escape'&&popup.isConnected){event.preventDefault();close();document.removeEventListener('keydown',onKey)}
      };
      document.addEventListener('keydown',onKey);
      popup.querySelector('button').focus()
    })
  }
  $('creditsBack').onclick=()=>{sfx('ui');showMainMenu()}
}

function showStoryArchive(open='reports'){
  state='storyarchive';
  const progress=saveData.storyProgress||{};
  const seen=new Set(progress.seenScenes||[]),files=new Set(progress.recoveredFiles||[]);
  const scenes=allStoryScenes.filter(scene=>seen.has(scene.id));
  const memos=corporateMemos.filter(memo=>files.has(memo.id));
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const reports=worlds.map((w,index)=>{
    const total=corporateMemos.filter(m=>m.worldIndex===index).length;
    const count=memos.filter(m=>m.worldIndex===index).length;
    return `<article class="report" style="--ink:${w.accent}">
      <i aria-hidden="true" style="background-position:${index%2*100}% ${index>1?100:0}%"></i>
      <div><small>Sector ${String(index+1).padStart(2,'0')}</small><h3>${esc(w.name)}</h3>
      <p>${count===total?'Investigation complete.':'Reach Room 10 for evidence. Clear the sector for the remaining reports.'}</p></div>
      <div class="report-progress">${count} / ${total} records recovered
        <div aria-hidden="true">${Array.from({length:total},(_,i)=>'<b class="'+(i<count?'found':'')+'"></b>').join('')}</div>
      </div></article>`;
  }).join('');
  const transmissions=scenes.map(s=>`<button type="button" class="transmission" data-replay-scene="${esc(s.id)}" style="--ink:${esc(s.accent||'#72f6ff')}">
    <small>${esc(s.chapter)}</small><b>${esc(s.title)}</b><span>▶ Replay transmission</span></button>`).join('');
  const documents=memos.map(m=>`<article class="memo">
    <small>${esc(m.code)} · Internal</small><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p>
    <details><summary>Open document</summary><p>${esc(m.body)}</p></details>
    <button type="button" data-replay-memo="${esc(m.id)}">▶ Replay recovery</button></article>`).join('');
  const folders=[
    ['reports','Sector reports',worlds.length,reports],
    ['transmissions','Transmissions',scenes.length+' / '+allStoryScenes.length,transmissions||'<p>Start a Campaign run to unlock your first briefing.</p>'],
    ['memos','Internal memos',memos.length+' / '+corporateMemos.length,documents||'<p>Reach Room 10 for your first report. Clear the sector for the rest.</p>']
  ];
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal story-archive-modal';
  modal.innerHTML=`<div class="archive logbook">
    <div class="archive-bar"><h2>V-Corp story archive</h2><small>Recovered records · Access restricted</small></div>
    <div class="archive-split"><div class="archive-nav" role="group" aria-label="Story folders">
      ${folders.map(([key,label,count])=>`<button type="button" data-folder="${key}" aria-pressed="${open===key}">${label} <b>${count}</b></button>`).join('')}
    </div><div class="archive-scroll" tabindex="0" aria-label="Recovered records">
      ${folders.map(([key,label,count,contents])=>`<section data-archive="${key}" ${open===key?'':'hidden'}>
        <div class="archive-title"><h3>${label}</h3><small>${count} ${key==='reports'?'sectors':'recovered'}</small></div>
        <div class="log-entries">${contents}</div></section>`).join('')}
    </div></div></div>`;
  addUnifiedCodexTabs('story');
  const foldersNav=modal.querySelectorAll('[data-folder]');
  for(const b of foldersNav)b.onclick=()=>{
    for(const button of foldersNav)button.setAttribute('aria-pressed',button===b);
    for(const section of modal.querySelectorAll('[data-archive]'))section.hidden=section.dataset.archive!==b.dataset.folder;
    modal.querySelector('.archive-scroll').scrollTop=0;
  };
  modal.querySelectorAll('[data-replay-memo]').forEach(button=>button.onclick=()=>{
    const memo=memos.find(item=>item.id===button.dataset.replayMemo);
    if(memo)narrative.replay(loreRecovery(memo),()=>{
      showStoryArchive('memos');
      const replay=[...modal.querySelectorAll('[data-replay-memo]')].find(b=>b.dataset.replayMemo===memo.id);
      replay?.focus();
    });
  });
  modal.querySelectorAll('[data-replay-scene]').forEach(button=>button.onclick=()=>{
    const scene=scenes.find(item=>item.id===button.dataset.replayScene);
    if(scene)narrative.replay(signalEnding(withEvidence(scene,progress.recoveredFiles),progress.signalEnding),()=>{
      showStoryArchive('transmissions');
      const replay=[...modal.querySelectorAll('[data-replay-scene]')].find(b=>b.dataset.replayScene===scene.id);
      replay?.focus();
    });
  });
}

// Keep discovery, ranks and active bonuses tied to the saved collection.
// Unknown entries contribute a numbered lock only, including in accessibility labels.
function registryMarkup(title,items,owned,summary,intro,filters,describe,{portrait=itemIcon,showArt=true}={}){
  const first=Math.max(0,items.findIndex(item=>owned[item.id]));
  const choices=items.map((item,i)=>{
    const entry=owned[item.id];
    return `<button type="button" data-record="${i}" aria-pressed="${i===first}" style="--ink:${entry?item.color:'#889ab5'}"
      aria-label="${entry?item.name:'Undiscovered '+(i+1)}">
      <span>${portrait(item,!entry)}</span><b>${entry?item.name:'No. '+String(i+1).padStart(2,'0')}</b>
    </button>`;
  }).join('');
  const cards=items.map((item,i)=>{
    const entry=owned[item.id];
    const [tag,info]=describe(item,entry);
    const heading=`<div class="record-title"><small>${tag}</small><h3>${entry?item.name:'Undiscovered'}</h3></div>`;
    const display=showArt?`<div class="record-display">
      <div class="record-art" aria-hidden="true"><div class="guide-dial"><i></i><i></i></div>
        <div class="guide-orbit"></div>${portrait(item,!entry)}</div>
      ${heading}
    </div>`:'';
    return `<article class="record ${entry?'is-discovered':'is-undiscovered'}" style="--tint:${entry?item.color:'#91a6c4'}" ${i===first?'':'hidden'}>
      ${display}
      <div class="record-copy" tabindex="0">${showArt?'':heading}${info}</div>
    </article>`;
  }).join('');
  return `<div class="archive registry">
    <div class="archive-bar"><h2>${title}</h2><div class="archive-totals">${summary.map(([key,value])=>`<span>${key} <b>${value}</b></span>`).join('')}</div></div>
    <div class="registry-layout">
      <div class="registry-index">${filters}
        <div class="registry-choices" role="group" aria-label="Choose from ${title}">${choices}</div>
      </div>
      <div class="registry-details${showArt?'':' text-only'}">
        ${intro?`<div class="registry-lead">${intro}</div>`:''}
        <div class="registry-pages" aria-live="polite">${cards||'<p>No matching entries.</p>'}</div>
      </div>
    </div></div>`;
}

function bindRegistry(content){
  const list=content.querySelector('.registry-choices');
  const cards=content.querySelectorAll('.record');
  const buttons=list.querySelectorAll('[data-record]');
  const reveal=b=>b.scrollIntoView({block:'nearest',inline:'nearest'});
  for(const [i,b] of buttons.entries()){
    if(b.getAttribute('aria-pressed')==='true')reveal(b);
    b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      stopCodexVideo();
      buttons.forEach((button,j)=>{
        button.setAttribute('aria-pressed',i===j);
        cards[j].hidden=i!==j;
      });
      cards[i].querySelector('.record-copy').scrollTop=0;
      content.querySelector('.registry-details').scrollTop=0;
      reveal(b);
    };
    b.onkeydown=e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      if(!e.key.startsWith('Arrow'))return;
      const cols=Math.max(1,[...buttons].filter(el=>el.offsetTop===buttons[0].offsetTop).length);
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols}[e.key];
      if(!delta)return;
      e.preventDefault();
      const next=buttons[(i+delta+buttons.length)%buttons.length];
      next.focus({preventScroll:true});
      next.click();
    };
  }
}

function showVoidWeaponCodex(){
  state='voidweapon-codex';
  let category='all';
  const modal=$('modal');
  const owned=Object.fromEntries(getOwnedVoidWeapons(saveData).map(weapon=>[weapon.id,weapon]));
  const ranks=Object.values(saveData.voidWeaponRefinements||{});
  const summary=[['Discovered',Object.keys(owned).length+' / '+voidWeapons.length],
    ['Refined',ranks.filter(r=>r>0).length],['Max rank',ranks.filter(r=>r>=MAX_VOID_WEAPON_REFINEMENT).length]];
  const intro='Use spare copies to refine weapons up to rank 5. Each rank improves stats and passives.';
  function describe(weapon,entry){
    if(!entry)return ['Void weapon · Locked','<div class="record-lock">Find in Void Shop → Mystery Deliveries</div>'];
    const rank=entry.refinementLevel||0;
    const equipped=Object.entries(saveData.equippedVoidWeapons||{}).filter(([,id])=>id===weapon.id)
      .map(([id])=>cores.find(c=>c.id===id)?.name||id.toUpperCase());
    const rarity=weapon.rarity||'legendary';
    const stars=rarity==='legendary'?5:rarity==='unique'?4:3;
    return [rarity+' · '+(weapon.category||'signature')+' · '+'★'.repeat(stars),`
      <div class="record-rank"><b>R${rank}/${MAX_VOID_WEAPON_REFINEMENT}</b>
        <span>${rank>=MAX_VOID_WEAPON_REFINEMENT?'Max rank':(MAX_VOID_WEAPON_REFINEMENT-rank)+' to max'}</span></div>
      <p>${weapon.description}</p>
      <div class="record-stats">${weaponStatMarkup(entry)}</div>
      <h4>${weapon.passive.name}</h4><p class="record-effect">${highlightEffectNumbers(entry.passive.description)}</p>
      <div class="record-footer"><span>Owned ×${entry.copies}</span><span>${equipped.length?'Equipped · '+equipped.join(', '):'Unequipped'}</span></div>`];
  }
  const matches=(w,key)=>key==='all'||(w.category||'signature')===key;
  function render(){
    const entries=voidWeapons.filter(w=>matches(w,category));
    const filters=`<div class="archive-switch" role="group" aria-label="Weapon category">${['all','general','signature'].map(key=>
      `<button type="button" data-weapon-category="${key}" aria-pressed="${key===category}">${key} <b>${voidWeapons.filter(w=>matches(w,key)).length}</b></button>`).join('')}</div>`;
    modal.className='modal void-weapon-codex-modal';
    modal.innerHTML=registryMarkup('Void weapons',entries,owned,summary,intro,filters,describe);
    modal.querySelectorAll('[data-weapon-category]').forEach(button=>button.onclick=()=>{
      if(button.dataset.weaponCategory===category)return;
      category=button.dataset.weaponCategory;
      render();
      modal.querySelector('[data-weapon-category="'+category+'"]').focus({preventScroll:true});
    });
    addUnifiedCodexTabs('weapons');
  }
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  render();
}

function showCompanionCodex(){
  state='companion-codex';
  const modal=$('modal');
  const safe=normalizeCompanionSave(saveData);
  const owned=Object.fromEntries(getOwnedCompanions(safe).map(companion=>[companion.id,companion]));
  const summary=[['Recruited',Object.keys(owned).length+' / '+companions.length],
    ['Equipped',owned[safe.equippedCompanionId]?.name||'None'],['Access',safe.companionSystemUnlocked?'Unlocked':'Locked']];
  const intro='Recruit companions through Mystery Deliveries. Equip one in Core Loadout.'+
    (safe.companionSystemUnlocked?'':' Clear Sector 1, Room 10 to equip a companion.');
  function describe(c,entry){
    if(!entry)return ['Companion · Locked','<div class="record-lock">Not recruited</div>'];
    const roles=c.role.map(role=>role.replace(/-/g,' ')).join(' / ');
    const moves=[['Basic attack',c.basicAttack],['Passive',c.passive],['Signature',c.signature]];
    return [c.rarity+' · '+'★'.repeat(c.stars)+' · '+roles,`
      <strong>${c.epithet}</strong> · ${elementLabel(c.element)}<p>${c.visual}</p>
      ${c.archiveNote?'<p><i>'+c.archiveNote+'</i></p>':''}
      ${moves.map(([label,move])=>`<h4>${label} · ${move.name}</h4><p>${highlightEffectNumbers(move.description)}</p>`).join('')}
      <div class="record-footer"><span>Owned ×${safe.companionInventory[c.id]}</span><span>${safe.equippedCompanionId===c.id?'Currently equipped':'Available'}</span></div>`];
  }
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  modal.className='modal companion-codex-modal';
  modal.innerHTML=registryMarkup('Companions',companions,owned,summary,intro,'',describe);
  addUnifiedCodexTabs('companions');
}

// Build the Perks page only for the visit. The modal is its sole owner.
function preparePerkCodex(){
  const content=document.createElement('div');
  content.className='unified-codex-content';
  // Earlier saves still use legacy evolution titles. Show only ranked perks
  // here, with current evolutions drawn separately from the core guide.
  const subtitles={
    ember:'Ignitions, fireball combos and Ring of Fire pulses.',
    corvus:'Brand targets to lower DEF and guide the brood.',
    frost:'Chill stacks, ice arrows, shatters and emergency wards.',
    flash:'Chained bolts, critical strikes and Static Shock.',
    nature:'Roots, healing and attack drones.',
    elemental:'Elemental marks, cube attacks and four-element combos.',
    vengeance:'Blood Shield, crimson blades and Bleed.',
    remielle:'Lumine stacks, Lumox echoes and Prism Flight.',
    nova:'Rend, Event Horizon and Black Sun.'
  };
  const general={key:'general',title:'SHARED PERKS',sub:'Perks last for the current run.',accent:'#72f6ff',items:[]};
  const groups=cores.map(c=>({key:c.id,title:c.name.replace(/ CORE$/,'')+' EXCLUSIVE PERKS',accent:c.color,sub:subtitles[c.id],items:[]}));
  for(const entry of PERKCODEXDATA){
    const title=entry[0];
    if(!PERK_MAX_RANK[title])continue;
    const owner=perkOwner(title);
    const group=groups.find(g=>g.key===owner);
    (group||general).items.push(entry);
  }
  const card=([title,glyph,text])=>{
    const rare=PERK_RARITY[title.trim().toUpperCase()]==='rare';
    return `<article class="perk-item${rare?' rare':''}"><div>${perkIcon(glyph,title)}<b>${title}</b></div>
      <p>${String(text||'').replace(/^RARE ·\s*/i,'')}</p>
      <small>${rare?'✦ Rare · ':''}Max rank ${PERK_MAX_RANK[title]}</small></article>`;
  };
  const jumps=cores.map((c,i)=>`<button type="button" style="--portrait:${i*100/(cores.length-1)}%" data-codex-jump="${c.id}">${c.name.replace(/ CORE$/,'')}</button>`).join('');
  const sections=[general,...groups].map(g=>{
    const form=dashForms[g.key];
    const milestones=coreIconInfo[g.key]?.e.map((entry,i)=>
      `<article class="perk-item evolution"><div>${evolutionIcon(g.key,i,'✦')}<b>LV ${(i+1)*5} · ${entry[1]}</b></div><p>${entry[2]}</p></article>`).join('')||'';
    const dash=form?`<div class="perk-thresholds">${form.tiers.map(t=>`<div>
      <strong>${t.name} · ${t.key}</strong><p><b>${t.at} ${t.at===1?'perk':'perks'}</b> ${t.base}</p>
      <p><b>${t.enhance} different perks</b> ${t.boost}</p></div>`).join('')}</div>`:'';
    return `<section id="codex-section-${g.key}" class="perk-chapter" style="--ink:${g.accent}">
      <div class="archive-title"><h3>${g.title}</h3><small>${g.items.length+(milestones?4:0)} entries</small></div>
      <p>${g.sub}</p>${dash}<div class="perk-list">${milestones}${g.items.map(card).join('')}</div></section>`;
  }).join('');
  content.innerHTML=`<div class="archive perk-book">
    <div class="archive-bar"><h2>Perk Codex</h2>
      <div class="perk-controls"><input type="search" placeholder="Find a perk or effect" aria-label="Search perks and evolutions">
        <button type="button" aria-pressed="false">✦ Rare perks</button></div>
    </div>
    <div class="archive-split"><div class="archive-nav" role="group" aria-label="Jump to perk group">
      <button type="button" data-shared aria-pressed="true">Shared</button>${jumps}
    </div><div class="archive-scroll" tabindex="0" aria-label="Perks">
      ${sections}<p class="no-perks" hidden>No matches. Try another search or turn off the rare filter.</p>
    </div></div></div>`;
  content.querySelectorAll('[data-codex-jump]').forEach(btn=>btn.onclick=()=>{
    const target=$('codex-section-'+btn.dataset.codexJump);
    if(target)target.scrollIntoView({behavior:'instant',block:'start'});
  });
  return content;
}

// Filtering never reconstructs icons or changes a saved build.
function bindPerkBook(content){
  const search=content.querySelector('input'),rare=content.querySelector('.perk-controls button');
  const list=content.querySelector('.archive-scroll');
  const links=[...content.querySelectorAll('.archive-nav button')];
  const chapters=[...list.querySelectorAll('.perk-chapter')];
  const entries=chapters.map(chapter=>[...chapter.querySelectorAll('.perk-item,.perk-thresholds>div')].map(node=>({
    node,text:node.textContent.toLowerCase(),rare:node.classList.contains('rare')
  })));
  const mark=()=>{
    // Measure in the same scaled coordinates as the scrollport.
    const bounds=list.getBoundingClientRect();
    const active=chapters.findIndex(c=>!c.hidden&&c.getBoundingClientRect().bottom>bounds.top+32*bounds.height/list.clientHeight);
    if(active===-1){links.forEach(b=>b.setAttribute('aria-pressed','false'));return;}
    if(links[active].getAttribute('aria-pressed')==='true')return;
    links.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
    links[active].scrollIntoView({block:'nearest',inline:'nearest'});
  };
  links[0].onclick=()=>{list.scrollTop=0;};
  const update=()=>{
    const term=search.value.trim().toLowerCase();
    const rareOnly=rare.getAttribute('aria-pressed')==='true';
    chapters.forEach((chapter,i)=>{
      const matchesGroup=chapter.querySelector('h3').textContent.toLowerCase().includes(term);
      const cards=entries[i];
      for(const item of cards)item.node.hidden=(rareOnly&&!item.rare)||(!matchesGroup&&!item.text.includes(term));
      const tiers=chapter.querySelector('.perk-thresholds');
      if(tiers)tiers.hidden=![...tiers.children].some(el=>!el.hidden);
      chapter.hidden=links[i].disabled=cards.every(item=>item.node.hidden);
    });
    list.querySelector('.no-perks').hidden=chapters.some(c=>!c.hidden);
    list.scrollTop=0;
    mark();
  };
  search.oninput=update;
  rare.onclick=()=>{
    rare.setAttribute('aria-pressed',rare.getAttribute('aria-pressed')!=='true');
    update();
  };
  list.onscroll=mark;
}

function showPerkCodex(){
  state='codex';
  const perkCodexContent=preparePerkCodex();
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal codex-modal';
  modal.replaceChildren(perkCodexContent);
  addUnifiedCodexTabs('perks');
  perkCodexContent.scrollTop=0;
}

function fieldRoster(){
  const tactics={
    leech:['An attached Leech drains 4 energy every half second for up to 3 seconds.','Dash to throw it off and stun it.'],
    mimic:['Imitates a repair kit. A tiny pink light gives it away. It lunges when you get close.','Shoot through it or use area damage. Real kits have a mint light and restore 6% HP.'],
    collector:['Steals a loose XP drop, then turns and runs. The pink lights mean it’s carrying XP.','Intercept it before the room ends. Destroy it to get the full drop back.'],
    stalker:['Slips off radar for 0.78s when your primary attack locks on. It circles towards your flank.','Use area attacks during the cloak. It needs 4.2s between phase shifts.'],
    parasite:['Dives into a nearby wreck. After 1.25s the host gets back up at 55% HP.','Hit the green lights before the shell opens. Raised hulls have no loot and cannot rise again.'],
    warden:['Pulses every 2.8s. Nearby allies gain an 18% shield and +8 DEF for 3s. The aura never stacks.','Draw the pack outside the violet ring or focus the Warden first.'],
    chaser:['Flies straight at the nearest target.','Lead it through piercing fire.'],
    runner:['Closes fast and deals light contact damage.','Cut across its path and keep moving.'],
    shooter:['Keeps its distance. A small spark at its eye precedes a quick dart.','Move sideways when the eye brightens.'],
    tank:['Heavy hull, high contact damage and strong knockback resistance.','Stay outside its reach and stack damage over time.'],
    hunter:['Weaves across the pursuit path to catch you on a turn.','Fly wide arcs and keep an escape route open.'],
    artillery:['Locks a heading for 0.9s. The chevron on its hull points along the shot.','Move across the chevron before the shell leaves.'],
    rammer:['Flashes red, locks its heading and charges for 0.48s.','Dodge across the rush. A direct hit deals double contact damage.']
  };
  const patrols=Object.keys(tactics).map(role=>{
    const special=specialists.find(e=>e.role===role);
    const sector=worlds.findIndex(w=>w.enemies.some(e=>e.role===role));
    const hull=special||worlds[sector].enemies.find(e=>e.role===role);
    const [behavior,counter]=tactics[role];
    return {...hull,id:role,name:role,local:!special,sector,behavior,counter,
      where:special?'Room '+special.room+'+  ·  Wave '+special.wave+'+':worlds.filter(w=>w.enemies.some(e=>e.role===role)).map(w=>w.name).join(' · ')};
  });
  const patterns={
    serpent:['Green light gathers at both fangs. Each releases two fans of split-tailed venom.','Wait for both bursts before crossing.'],
    seraph:['Six wing joints kindle in gold. Their burning feathers converge on your position at lock-on.','Move sideways once the lights lock. Watch the central fan below half HP.'],
    wyrm:['The jaw fills with embers before three bursts of molten cores follow the same lanes.','Slip between the first pair and hold until the third burst.'],
    crab:['Cyan plates close around each claw. Both release fans of armored shells. A central fan joins at half HP.','Step beyond the crossing point before weaving back.'],
    monarch:['Ice crystals form a row across your path, then launch as parallel lances.','Move past either end of the wall during the warning.'],
    oracle:['The iris opens into four petals. Each releases three smaller eyes.','Take the wide space between clusters. Watch the extra petal at half HP.']
  };
  const chiefs=titans.map(e=>{
    const locations=[];
    for(const w of worlds)for(const n of [5,10,15]){
      const b=campaignTitan(w.id,n);
      if(b?.pattern===e.pattern&&!b.pale){
        locations.push(w.name+' '+n);
      }
    }
    return {...e,name:e.type,behavior:patterns[e.pattern][0],counter:patterns[e.pattern][1],where:locations.join(' · ')+' · Survival'};
  });
  const sentinels=[5,10,15].map(n=>{
    const e=campaignTitan(4,n),[behavior,counter]=patterns[e.pattern];
    return {...e,name:e.type,behavior,counter,where:worlds[4].name+' · Room '+n};
  });
  const sectors=worlds.slice(0,4);
  const captains=sectors.map(w=>({
    name:campaignBossName(5,w.id),art:w.id,color:w.accent,captain:true,
    where:w.name+' · Room 5',
    behavior:'Alternates a fan of bright darts with two groups of forked bolts. Watch the sparks along its rim.',
    counter:'Dodge the middle dart. At half HP a new shot fills the gap between the two groups.'
  }));
  const wells=sectors.map(w=>({
    name:w.boss,art:4+w.id,color:w.accent,well:true,where:w.name+' · Room 20',
    behavior:'The bright rim releases a fan of hollow cores. The next volley fires through the previous gaps.',
    counter:'Move between the marked lanes. At half HP the fans widen and the pause between them shortens.'
  }));
  const bosses=chiefs.concat(captains,[
    {name:'Dread Warden',art:7,color:'#ff94ec',pattern:'fan',where:'Survival',behavior:'Locks a fan of rose darts onto your position. The fan widens as waves advance.',counter:'Move across the outer lane before the first volley.'},
    {name:'Solar Tyrant',art:4,color:'#ffbf61',pattern:'nova',where:'Survival',behavior:'Launches a full circle of blazing coals.',counter:'Pull away to widen the gaps. Save a dash for the follow-up.'},
    {name:'Rift Reaper',art:5,color:'#91faff',pattern:'fork',where:'Survival',behavior:'Splits blue, forked shots across two angled fans.',counter:'Use the middle until half HP. Then watch for the center shot.'}
  ],wells,sentinels,[
    {name:worlds[4].boss,sun:true,where:'Pale Terminus · Room 20',behavior:'Gold rings leave two opposing openings. Twin jets then sweep the marked sectors. Each phase shortens the gap between attacks.',counter:'Slip through an opening in the ring. Leave the yellow sectors before the jets ignite.'}
  ]).map((e,i)=>({color:'#ffe68d',...e,id:'boss'+i,isBoss:true}));
  return {patrols,bosses,signals:signals.map(s=>({...s,signal:true,name:s.title}))};
}

function showFieldGuide(group='patrols',focus=0){
  state='codex';
  const modal=$('modal'),groups=fieldRoster(),items=groups[group];
  const log=saveData.storyProgress?.signalLog||{};
  const calls=group==='signals';
  const intro=calls?'Two calls per sector. Gold marks identify hunt targets. Destroy both before clearing the room.':'';
  const index=items.map((e,i)=>({...e,slot:i}));
  const buttons=Object.keys(groups).map(key=>'<button data-field="'+key+'" aria-pressed="'+(group===key)+'">'+key+'</button>').join('');
  function describe(e){
    if(e.signal){
      const last=log[e.id],option=last&&signalOptions(e,last.returning)[last.index];
      return [option?'Signal recovered':'Unanswered', '<p>'+e.brief+'</p><h4>Last response</h4>'+
        (option?'<p>'+option.title+'</p><p class="record-effect">'+option.line.text+'</p><button class="field-replay" data-call="'+e.slot+'">Replay call →</button>':
        '<p>Listen for this signal between Campaign rooms. Your decision will appear here.</p>')];
    }
    const def=e.sun||e.well?14:enemyArmor(e);
    return [e.isBoss?'Boss':'Patrol',`
      <div class="field-defense"><small>Base defense</small><b>${def} DEF</b></div>
      <section><h4>${e.isBoss?'Attack pattern':'Behavior'}</h4><p>${e.behavior}</p></section>
      <section class="field-counter"><h4>Counter</h4><p>${e.counter}</p></section>
      <section><h4>Found in</h4><p>${e.where}</p></section>`];
  }
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal void-weapon-codex-modal field-guide';
  modal.innerHTML=registryMarkup('Field guide',index,Object.fromEntries(index.map(e=>[e.id,e])),
    [['Patrols',groups.patrols.length],['Bosses',groups.bosses.length],['Calls',signals.filter(s=>log[s.id]).length+'/'+signals.length]],
    intro,'<div class="archive-switch" role="group" aria-label="Field guide sections">'+buttons+'</div>',describe,{
      showArt:calls,
      portrait:e=>'<canvas width="1" height="1" aria-hidden="true" data-hull="'+e.slot+'"></canvas>'
    });
  addUnifiedCodexTabs('enemies');
  const panel=modal.querySelector('.registry');
  for(const b of panel.querySelectorAll('[data-field]'))b.onclick=()=>{
    if(b.dataset.field===group)return;
    showFieldGuide(b.dataset.field);
    modal.querySelector('[data-field="'+b.dataset.field+'"]').focus({preventScroll:true});
  };
  for(const canvas of panel.querySelectorAll('[data-hull]')){
    paintFieldUnit(canvas,index[canvas.dataset.hull],0,coreMedia);
  }
  if(!calls)return;
  if(focus)panel.querySelector('[data-record="'+focus+'"]').click();
  for(const b of panel.querySelectorAll('[data-call]'))b.onclick=()=>{
    const e=index[b.dataset.call],last=log[e.id];
    const lines=last.returning?e.returnLines:e.lines;
    const response=signalOptions(e,last.returning)[last.index];
    const selection={speaker:'EXPLORER',role:'LOGGED DECISION',text:response.title+'.',expression:'calm'};
    const scene=signalScene(e,[...lines,selection,response.line]);
    scene.worldIndex=last.world;scene.room=last.room;
    narrative.play(scene,{force:true,markSeen:false,onComplete:()=>showFieldGuide('signals',e.slot)});
  };
  // Only the visible signal portrait animates. Enemy entries have static list icons.
  if(reducedMotion.matches)return;
  let last=-1;
  function animate(time){
    if(!panel.isConnected||reducedMotion.matches)return;
    const frame=Math.floor(time/100);
    if(frame!==last){
      const canvas=panel.querySelector('.record:not([hidden]) [data-hull]');
      paintFieldUnit(canvas,index[canvas.dataset.hull],frame,coreMedia);
      last=frame;
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}


const codexClips=['normal','passive','skill','ultimate','dash','weapon'];
const clipLabels=['Basic','Passive','Skill','Ultimate','Dash','Weapon'];
function coreSignature(id){
  return voidWeapons.find(weapon=>weapon.signatureCoreId===id);
}

// Ability and equipment panels use the same units, colors and line breaks.
function highlightEffectNumbers(value){
  return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/[+−]?\d+(?:,\d{3})*(?:\.\d+)?(?:%|s\b)?/g,'<span class="effect-value">$&</span>');
}

function codexDemoUrl(file,extension){
  const url='assets/codex/'+file+'.'+extension;
  if(file==='corvus-ultimate')return url+'?v=13';
  if(file==='corvus-forms')return url+'?v=6';
  if(file==='blood-dividend')return url+'?v=2';
  if(file.startsWith('corvus-')||file==='funeral-eclipse')return url+'?v=12';
  return url;
}

// Only the selected thumbnail is needed before Play. GIFs never loop.
// Keep the button mounted for keyboard focus and cancel stale loads on exit.
let activeCodexDemo=null;
function stopCodexVideo(){
  activeCodexDemo?.stop();
}

function codexDemo(file,label,weapon=false){
  return `<div class="guide-screen">
    <button type="button" class="guide-play" data-demo="${file}" data-label="${label}" aria-label="Play ${label}">
      <img src="${codexDemoUrl(file,'webp')}" alt="" width="320" height="180" loading="lazy" decoding="async">
      <span>▶ &nbsp;${weapon?'Play R0 demo':'Play demo'}</span>
    </button>
  </div>`;
}

function bindCodexDemo(button){
  const {demo,label}=button.dataset;
  const badge=button.querySelector('span');
  function status(action,text){
    button.setAttribute('aria-label',action+' '+label);
    badge.textContent=text;
  }
  button.onclick=()=>{
    const stopping=activeCodexDemo?.button===button;
    stopCodexVideo();
    if(stopping)return;
    const image=document.createElement('img');
    let timer;
    function onVisibility(){
      if(document.hidden)stop();
    }
    function stop(failed=false){
      document.removeEventListener('visibilitychange',onVisibility);
      clearTimeout(timer);
      image.onload=image.onerror=null;
      image.removeAttribute('src');
      image.remove();
      activeCodexDemo=null;
      status(failed?'Retry':'Replay',failed?'↻ Retry demo':'▶ Replay');
    }
    document.addEventListener('visibilitychange',onVisibility);
    activeCodexDemo={button,stop};
    status('Cancel','× Cancel');
    image.alt='';
    image.decoding='async';
    image.onload=()=>{
      status('Stop','■ Stop');
      // Single-pass clips last at most 6.5 s. Release decoded frames even
      // if the player leaves the Codex open after the animation finishes.
      timer=setTimeout(stop,6800);
    };
    image.onerror=()=>stop(true);
    button.appendChild(image);
    image.src=codexDemoUrl(demo,'gif');
  };
}

// The registry rebuilds its cards on every filter change. Add the demo
// only to named, discovered cards after the reusable modal mounts its grid.
function mountWeaponDemos(modal){
  const grid=modal.querySelector('.registry-pages');
  if(!grid||grid.dataset.demos)return;
  grid.dataset.demos='ready';
  stopCodexVideo();
  const cards=grid.querySelectorAll('.is-discovered');
  if(!cards.length)return;

  const byName=new Map(voidWeapons.map(w=>[w.name,w]));
  for(const card of cards){
    const weapon=byName.get(card.querySelector('h3').textContent);
    if(!weapon)continue;
    const footer=card.querySelector('.record-footer');
    footer.insertAdjacentHTML('beforebegin',codexDemo(weapon.id,weapon.name+' · R0',true)+'<div class="guide-caption">Rank 0 demos may use faster attacks or guaranteed critical hits.</div>');
    bindCodexDemo(card.querySelector('[data-demo]'));
  }
}

function coreLesson(id,key){
  const guide=coreDetails[id],tips=coreTactics[id],form=dashForms[id].tiers[0];
  if(key==='weapon'){
    const weapon=getVoidWeapon(coreSignature(id).id,0);
    return {name:weapon.name,effect:weapon.passive.description,tip:tips.weapon,file:weapon.id};
  }
  const titles={normal:tips.basic,passive:guide.passiveName||tips.passive,skill:guide.skillName,ultimate:guide.ultimateName,dash:form.name};
  const effect=key==='dash'?
    `Dash in your current or last direction. Gain 0.25s of invulnerability. Cooldown: 3.5s.\n`+
    `${form.at} exclusive perk: ${form.base}\n${form.enhance} different exclusive perks: ${form.boost}`:
    guide[key];
  return {name:titles[key],effect,tip:key==='passive'?tips.trigger:tips[key],file:id+'-'+key};
}

// Line icons are part of the console. The portraits and ability tiles use
// the game's own sprite sheets and only the selected demo decodes a GIF.
function guideSymbol(name){
  const paths={
    Overview:'M12 2 3 8v9l9 5 9-5V8ZM3 8l9 5 9-5m-9 5v9M8 5l9 5',
    Abilities:'M13 2 4 14h7l-1 8 10-13h-8Z',
    Evolutions:'M12 3v6m0 6v6M3 12h6m6 0h6M12 8l4 4-4 4-4-4ZM6 5l2 2m8 10 2 2m0-14-2 2M8 17l-2 2',
    Upgrades:'M4 11l8-7 8 7M4 18l8-7 8 7m-10 1 2-2 2 2',
    hp:'M12 21 3 12C-2 4 8 1 12 7c4-6 14-3 9 5ZM6 12h4l2-3 2 6 2-3h2',
    attack:'M8 14 17 4l4-1-1 5-10 9M5 13l7 7M3 21l5-5',
    armor:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM12 7v9',
    crit:'M2 12h6m8 0h6M12 2v6m0 8v6M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0M11 12h2',
    speed:'M2 6h11M2 12h6m-4 6h4M17 4l-6 10h5l-2 7 8-12h-6Z',
    rate:'M4 4l7 8-7 8m9-16 7 8-7 8',
    next:'M8 4l8 8-8 8',
    lock:'M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5Zm7 4v3'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="${paths[name]}"/></svg>`;
}

function guideIdentity(c){
  const available=isCoreUnlocked(c.id);
  return `<div class="guide-heading">
    <div class="guide-element">${elementLabel(coreDetails[c.id].element)}</div>
    <h2 id="menuHeading">${c.name}</h2>
    <div class="guide-access">${available?'<i></i> Available':guideSymbol('lock')+coreUnlockMessage(c.id)}</div>
  </div>`;
}

function codexFilm(c,key,heading=''){
  const column=codexClips.indexOf(key);
  const {name,effect,tip,file}=coreLesson(c.id,key);
  const header=['Basic Attack','Passive','Core Skill · E','Ultimate · Q · 100 energy','Dash · Space','Signature Void Weapon · R0'][column];
  return `<div class="guide-media">${codexDemo(file,c.name+' · '+name,key==='weapon')}</div>
    <div class="guide-reading" tabindex="0" aria-label="Ability details">${heading}<div class="guide-copy" aria-live="polite">
      <small>${header}</small>
      <h3>${name}</h3><p id="guideEffect">${highlightEffectNumbers(effect)}</p>
      <div class="guide-tip"><small>In combat</small><p id="guideTip">${tip}</p></div>
      ${key==='weapon'?'<p>Only '+c.name+' gets this passive. Other cores keep the stat bonuses.</p>':''}
      <div class="guide-caption">Values are shown before mastery and other bonuses. Demos may use faster attacks or guaranteed critical hits.</div>
    </div></div>`;
}

// The still is visible while the selected portrait prepares. Only the
// Evolutions page exposes the five form controls.
function guideStage(id,tier=0,forms=false){
  const spec=ascensions[id];
  const names=['Base form',spec.awakening[0],'Specialization','Path upgrade',spec.final[0]];
  const levels=['Base','Lv 5','Lv 10','Lv 15','Lv 20'];
  return `<div class="guide-stage">
    <div class="guide-sky">
      <div class="guide-sphere" aria-hidden="true">
        <div class="guide-dial"><i></i><i></i></div>
        <div class="guide-orbit"></div>
        <div id="guidePortrait" class="guide-art" data-tier="${tier}" data-core="${id}" style="background-image:url('${codexDemoUrl(id+'-forms','webp')}');background-position:${tier*25}% center"></div>
      </div>
      <div class="guide-floor" aria-hidden="true"></div>
      <button type="button" data-step="-1" aria-label="Previous core">${guideSymbol('next')}</button>
      <button type="button" data-step="1" aria-label="Next core">${guideSymbol('next')}</button>
    </div>
    ${forms?`<div class="guide-forms" role="group" aria-label="Preview evolution">
      <b aria-live="polite">${names[tier]}</b>
      ${levels.map((label,i)=>`<button type="button" data-form="${i}" data-form-name="${names[i]}" aria-label="${label} · ${names[i]}" aria-pressed="${i===tier}"><i></i>${label}</button>`).join('')}
    </div>`:''}
  </div>`;
}

function guideOverview(c){
  const weapon=coreSignature(c.id);
  const stats=[
    ['hp','Max HP',c.maxHp],['attack','ATK',(BASE_ATK*c.dmg).toFixed(1)],
    ['armor','DEF',c.armor],
    ['crit','Crit chance',Math.round((c.critChance??.12)*100)+'%'],
    ['rate','Attack speed',c.fireRate.toFixed(2)+'/s'],['speed','Move speed','×'+c.speed.toFixed(2)]
  ];
  return guideStage(c.id)+`<div class="guide-reading" tabindex="0" aria-label="Core profile">
    ${guideIdentity(c)}
    <p class="guide-style">${coreTactics[c.id].style}</p>
    <h3 class="guide-rule">Base stats</h3>
    <dl class="guide-stats">${stats.map(([glyph,label,value])=>`<div><dt>${guideSymbol(glyph)}${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <button type="button" class="guide-weapon" data-signature>${itemIcon(weapon)}
      <span><small>Signature Void Weapon</small><strong>${weapon.name}</strong></span>${guideSymbol('next')}
    </button>
  </div>`;
}

function codexEvolution(id,tier=1){
  const spec=ascensions[id],tips=coreTactics[id],core=cores.find(c=>c.id===id);
  const level=(label,[title,description])=>`<small>${label}</small><h3>${title}</h3><p>${description}</p>`;
  const paths=stage=>spec.paths.map((path,i)=>`<article><h3>${spec.pathLabels?.[path[0]]??path[0]}</h3>
    <p>${path[stage]}</p>${stage===1?`<p class="guide-advice">${tips.paths[i]}</p>`:''}</article>`).join('');
  const entries=[
    level('Starting form',[core.name,core.perk]),
    level('Lv 5 · Awakening',spec.awakening),
    '<small>Lv 10 · Choose a path</small>'+paths(1),
    '<small>Lv 15 · Path upgrade</small>'+paths(2),
    level('Lv 20 · Final form',spec.final)+'<p>Level 20 refills your energy.</p>'
  ];
  return guideStage(id,tier,true)+`<div class="guide-reading" tabindex="0" aria-label="Evolution details">
    ${guideIdentity(core)}
    <section class="guide-growth" aria-live="polite">${entries.map((entry,i)=>`<div data-stage="${i}" ${i===tier?'':'hidden'}>${entry}</div>`).join('')}</section>
    <div class="guide-tip"><small>${id==='nature'?'Growth':'Per evolution'}</small><p>${tips.growth}</p></div>
  </div>`;
}

function codexUpgrades(id){
  const tips=coreTactics[id];
  const milestones=dashForms[id].tiers.map(t=>`<article>
    <h3><small>${t.key}</small>${t.name}</h3>
    <p><b>${t.at} distinct</b> ${t.base}</p><p><b>${t.enhance} distinct</b> ${t.boost}</p></article>`).join('');
  const perks=PERKCODEXDATA.filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title]);
  const list=perks.map(([title,glyph,text])=>`<article><strong>${perkIcon(glyph,title)} ${title.split(': ').at(-1)}</strong>
    <p>${text}</p><small>Max rank ${PERK_MAX_RANK[title]}</small></article>`).join('');
  const ranks=coreUpgradeDefs.map(d=>`<article><strong>${d.name}</strong><p>${d.desc}</p>
    <small>Owned ${coreUpgradeRank(id,d.id)} / ${d.max}</small></article>`).join('');
  return `<section class="guide-milestones" tabindex="0" aria-label="Exclusive milestones">
    <h3 class="guide-rule">Exclusive milestones</h3>
    <p>Each different exclusive perk counts once toward these bonuses. Trade away its last rank and you lose that point.</p>
    ${milestones}
  </section>
  <div class="guide-reading" tabindex="0" aria-label="Upgrade details">
    ${guideIdentity(cores.find(c=>c.id===id))}
    <details><summary>${perks.length} exclusive perks</summary>${list}</details>
    <details open><summary>Mastery during a run</summary>
      <article><small>E · Core Skill Mastery · ${PERK_MAX_RANK['CORE SKILL MASTERY']} ranks</small><p>${tips.eRank}</p></article>
      <article><small>Q · Ultimate Mastery · ${PERK_MAX_RANK['ULTIMATE MASTERY']} ranks</small><p>${tips.qRank}</p></article>
    </details>
    <details><summary>Permanent upgrades</summary>
      <p>Spend Nexus Fragments in the Void Shop. Upgrades apply to all cores on future runs.</p>${ranks}
    </details>
  </div>`;
}

function guideRoster(){
  return `<div class="guide-roster" role="group" aria-label="Choose a core">${cores.map((c,i)=>
      `<button type="button" data-guide-core="${c.id}" style="--ink:${c.color}" aria-label="${c.name}${isCoreUnlocked(c.id)?'':', locked'}">
       <span class="guide-portrait" aria-hidden="true" style="background-position:${i*100/(cores.length-1)}% 0"></span>
       <span>${c.name.replace(/ CORE$/,'')}</span>${isCoreUnlocked(c.id)?'':guideSymbol('lock')}</button>`).join('')}</div>`;
}

function showCoreCodex(){
  state='codex';
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-codex-modal';
  let index=0,page='Overview',key='normal',tier=1;
  const pages=['Overview','Abilities','Evolutions','Upgrades'];
  modal.innerHTML=`<div class="core-guide">
    ${guideRoster()}
    <div class="guide-pages" role="group" aria-label="Core guide">
      ${pages.map(label=>`<button type="button" data-guide-page="${label}">${guideSymbol(label)}<span>${label}</span></button>`).join('')}
    </div>
    <div class="guide-body"></div>
  </div>`;
  addUnifiedCodexTabs('cores');
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]'),tabs=guide.querySelectorAll('[data-guide-page]');
  function clipIcon(id,clip,i){
    if(clip==='weapon')return itemIcon(coreSignature(id));
    if(clip==='dash')return icon('speed','➤');
    return abilityIcon(id,i,coreIconInfo[id].a[i][0]);
  }
  function renderFilm(){
    stopCodexVideo();
    for(const b of body.querySelectorAll('[data-guide-clip]'))b.setAttribute('aria-pressed',b.dataset.guideClip===key);
    const panel=body.querySelector('.guide-lesson');
    const selected=cores[index];
    panel.innerHTML=codexFilm(selected,key,guideIdentity(selected));
    bindCodexDemo(panel.querySelector('.guide-play'));
  }
  function selectForm(button){
    tier=Number(button.dataset.form);
    const art=body.querySelector('.guide-art');
    art.dataset.tier=String(tier);
    refreshGuidePortrait();
    art.style.backgroundPosition=tier*25+'% center';
    body.querySelector('.guide-forms b').textContent=button.dataset.formName;
    for(const b of body.querySelectorAll('[data-form]'))b.setAttribute('aria-pressed',b===button);
    for(const entry of body.querySelectorAll('[data-stage]'))entry.hidden=Number(entry.dataset.stage)!==tier;
    body.querySelector('.guide-reading').scrollTop=0;
  }
  function renderPage(){
    stopCodexVideo();
    for(const b of tabs)b.setAttribute('aria-pressed',b.dataset.guidePage===page);
    const c=cores[index],id=c.id;
    guide.dataset.page=page;
    if(page==='Abilities'){
      body.innerHTML=`<div class="guide-lesson"></div>
        <div class="guide-clips" role="group" aria-label="Choose an ability">${codexClips.map((clip,i)=>
          `<button type="button" data-guide-clip="${clip}" aria-label="${clipLabels[i]} · ${coreLesson(id,clip).name}">${clipIcon(id,clip,i)}<span>${clipLabels[i]}</span></button>`).join('')}</div>`;
      renderFilm();
    }else if(page==='Evolutions')body.innerHTML=codexEvolution(id,tier);
    else if(page==='Upgrades')body.innerHTML=codexUpgrades(id);
    else body.innerHTML=guideOverview(c);
    syncScreenGraphics();
    body.scrollTop=0;
  }
  function select(next){
    index=(next+cores.length)%cores.length;
    const c=cores[index];
    guide.style.setProperty('--tint',c.color);
    for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===c.id);
    const active=roster[index];
    if(active.parentElement.scrollWidth>active.parentElement.clientWidth){
      active.scrollIntoView({block:'nearest',inline:'center'});
    }
    renderPage();
  }
  roster.forEach((b,i)=>{b.onclick=()=>select(i);});
  for(const b of tabs)b.onclick=()=>{
    page=b.dataset.guidePage;
    renderPage();
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.step){
      const step=b.dataset.step;
      select(index+Number(step));
      body.querySelector('[data-step="'+step+'"]').focus({preventScroll:true});
    }else if(b.dataset.form!==undefined)selectForm(b);
    else if(b.dataset.guideClip){
      key=b.dataset.guideClip;
      renderFilm();
      body.scrollTop=0;
    }else if(b.hasAttribute('data-signature')){
      key='weapon';
      page='Abilities';
      renderPage();
      body.querySelector('[data-guide-clip="weapon"]').focus({preventScroll:true});
    }
  };
  guide.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const group=e.target.closest('[role="group"]');
    if(!group)return;
    const vertical=group.classList.contains('guide-pages');
    const prev=e.key==='ArrowLeft'||(vertical&&e.key==='ArrowUp');
    const next=e.key==='ArrowRight'||(vertical&&e.key==='ArrowDown');
    if(!prev&&!next)return;
    const buttons=[...group.querySelectorAll('button')];
    const at=buttons.indexOf(e.target);
    if(at<0)return;
    e.preventDefault();
    const button=buttons[(at+(next?1:-1)+buttons.length)%buttons.length];
    button.focus({preventScroll:true});
    button.click();
  };
  select(0);
}


function beginSelectedWorld(idx){
  currentWorld=idx;
  saveData.lastWorld=idx;
  persist();
  hoveredWorldPreview=idx;
  loadSectorGraphics(idx,world().name,()=>{run++;start();});
}

// Give a fast decode a chance to finish without flashing a loading page.
// The backdrop has a procedural fallback, so slow or failed requests
// cannot strand the player here. Each request owns its timers and input lock.
function loadSectorGraphics(id,label,enter,pilotId,tier=0){
  loadingSector?.cancel();
  state='worldloading';
  syncScreenGraphics();
  $('phase').textContent='LOADING SECTOR';
  const panel=$('modal');
  panel.inert=true;
  const job=loadingSector={cancel};
  const notice=setTimeout(()=>{
    if(loadingSector!==job||state!=='worldloading')return;
    $('overlay').classList.remove('hidden','closing');
    panel.inert=false; // The status replaces the controls and can be announced.
    panel.className='modal';
    panel.innerHTML=`<div class="world-loading" role="status"><div class="eyebrow">VOID PROTOCOL</div><h2>${label}</h2><p>Loading sector…</p><div class="world-loading-track"><span></span></div></div>`;
  },100);
  const deadline=setTimeout(finish,650);
  function cancel(){
    if(loadingSector!==job)return;
    clearTimeout(notice);
    clearTimeout(deadline);
    loadingSector=null;
    panel.inert=false;
  }
  function finish(){
    if(loadingSector!==job)return;
    cancel();
    if(state==='worldloading')enter();
  }
  const sky=scenery.preload(id);
  const pilot=pilotId&&warmFlightArt(pilotId,tier,()=>loadingSector===job&&state==='worldloading');
  (pilot?Promise.all([sky,pilot]):sky).then(finish,finish);
}

function showWorldSelect(){
  clearToast();
  hoveredWorldPreview=null;
  state='worldselect';
  syncScreenGraphics();
  $('phase').textContent='CAMPAIGN MAP';
  $('overlay').classList.remove('hidden','closing');
  const initial=Math.max(0,Math.min(worlds.length-1,Number(saveData.lastWorld)||0));
  let selected=initial;
  const modal=$('modal');
  modal.className='modal star-chart';
  modal.innerHTML=`<div class="chart-shell">
  <canvas aria-hidden="true"></canvas>
  <div class="chart-bar">
   <button type="button" id="worldHoloBack" aria-label="Back to main menu">←</button>
   <h2>CAMPAIGN MAP</h2>
   <div class="chart-route" aria-hidden="true">${worlds.map((w,i)=>
     `<span class="${saveData.bestRooms[i]>=w.rooms?'cleared':''}">${String(i+1).padStart(2,'0')}</span>`).join('')}</div>
   <button type="button" id="worldTraining">${icon('target','⌖')} TRAINING</button>
  </div>
  <div class="chart-field" id="worldHoloTrack" role="group" aria-label="Campaign destinations">
   ${worlds.map((w,i)=>`<button type="button" data-holo-world="${i}" class="chart-node" aria-label="${w.name}${i<saveData.unlockedWorlds?'':', locked'}">
    <span>${i>=saveData.unlockedWorlds?icon('lock','⌁'):''}${w.name}</span></button>`).join('')}
  </div>
  <div class="chart-deck">
   <div class="chart-info" aria-live="polite">
    <div class="chart-meta"><span id="worldHoloKicker"></span><i></i><span id="worldHoloThreat"></span></div>
    <div class="chart-heading">
     <button type="button" id="worldHoloPrev" aria-label="Previous sector">‹</button>
     <h3 id="worldHoloName"></h3>
     <button type="button" id="worldHoloNext" aria-label="Next sector">›</button>
    </div>
    <p id="worldHoloDescription"></p>
   </div>
   <div class="chart-status">
    <div class="chart-stats"><span>BEST RUN <b id="worldHoloBest"></b></span>
    <button type="button" id="worldDifficultyToggle" aria-pressed="false" disabled><i></i><span class="difficulty-toggle-label">NORMAL</span></button></div>
    <div class="chart-progress" aria-hidden="true"></div>
    <button type="button" id="worldHoloDeploy"></button>
   </div>
  </div>
 </div>`;
  const worldThreat=['ELEVATED','HIGH','SEVERE','CRITICAL','EXTINCTION'];
  paintChart=createStarChart($('worldHoloTrack'),worlds,saveData.unlockedWorlds,coreMedia.worlds);
  function selectWorld(index){
    selected=index;
    const w=worlds[selected],unlocked=selected<saveData.unlockedWorlds;
    hoveredWorldPreview=selected;
    canvasDirty=true;
    modal.style.setProperty('--world-accent',w.accent);
    $('worldHoloKicker').textContent='SECTOR '+String(selected+1).padStart(2,'0')+' / '+String(worlds.length).padStart(2,'0');
    $('worldHoloThreat').textContent=worldThreat[selected]+' THREAT';
    $('worldHoloName').textContent=w.name;
    $('worldHoloDescription').textContent=w.desc;
    const hardUnlocked=hardModeUnlocked(),hard=hardUnlocked&&!!saveData.hardModeByWorld?.[selected];
    difficultyToggle.disabled=!hardUnlocked||!unlocked;
    difficultyToggle.setAttribute('aria-pressed',String(hard));
    difficultyToggle.title=hardUnlocked?'Switch between Normal and Hard difficulty':'Clear all five sectors to unlock Hard difficulty';
    difficultyToggle.querySelector('span').textContent=hard?'HARD':'NORMAL';
    $('worldHoloBest').textContent=(saveData.bestRooms[selected]||0)+' / '+w.rooms;
    modal.querySelectorAll('.chart-route span').forEach((point,i)=>point.classList.toggle('here',selected===i));
    const meter=modal.querySelector('.chart-progress');
    meter.style.setProperty('--rooms',w.rooms);
    meter.style.setProperty('--cleared',Math.min(100,100*(saveData.bestRooms[selected]||0)/w.rooms)+'%');
    const launch=$('worldHoloDeploy');
    launch.disabled=!unlocked;
    launch.innerHTML=unlocked?'CHOOSE CORE <span>→</span>':icon('lock','⌁')+' CLEAR '+worlds[selected-1].name;
    $('worldHoloPrev').disabled=selected===0;
    $('worldHoloNext').disabled=selected===worlds.length-1;
    modal.querySelectorAll('[data-holo-world]').forEach((button,i)=>{
      button.classList.toggle('active',i===selected);
      button.setAttribute('aria-current',String(i===selected));
    });
  }
  function deploy(){
    if(selected>=saveData.unlockedWorlds)return;
    const idx=selected;
    if(saveData.campaignCheckpoint){
      confirmInGame('START A NEW RUN?','You’ll lose your current build and checkpoint. Your collection and permanent upgrades stay safe.','REPLACE RUN',()=>{saveData.campaignCheckpoint=null;beginSelectedWorld(idx)},showWorldSelect,'KEEP CURRENT RUN');
      return
    }
    saveData.campaignCheckpoint=null;
    beginSelectedWorld(idx);
  }
  modal.querySelectorAll('[data-holo-world]').forEach((b,i)=>b.addEventListener('click',()=>selectWorld(i)));
  const difficultyToggle=$('worldDifficultyToggle');
  difficultyToggle.onclick=()=>{
    if(!hardModeUnlocked())return;
    setWorldHardMode(selected,!saveData.hardModeByWorld?.[selected]);
    selectWorld(selected);
  };
  $('worldHoloPrev').onclick=()=>selectWorld(Math.max(0,selected-1));
  $('worldHoloNext').onclick=()=>selectWorld(Math.min(worlds.length-1,selected+1));
  $('worldHoloDeploy').onclick=deploy;
  $('worldTraining').onclick=startTraining;
  setupSelectorControls('worldHolo');
  $('worldHoloBack').onclick=showMainMenu;
  selectWorld(initial);
}

function completeWorld(){
  const w=world();
  const completedIndex=currentWorld;
  saveData.campaignCheckpoint=null;
  saveData.bestRooms[completedIndex]=Math.max(saveData.bestRooms[completedIndex]||0,w.rooms);
  const lastWorld=completedIndex===worlds.length-1;
  saveData.unlockedWorlds=Math.min(worlds.length,Math.max(saveData.unlockedWorlds,completedIndex+2));
  if(allWorldsCleared())saveData.hardModeUnlocked=true;
  const recovered=corporateMemos.filter(m=>m.worldIndex===completedIndex&&!saveData.storyProgress.recoveredFiles.includes(m.id));
  for(const memo of recovered)saveData.storyProgress.recoveredFiles.push(memo.id);
  persist();
  const showWorldResult=()=>{
    if(!lastWorld){
      const next=worlds[completedIndex+1];
      state='worldcomplete';
      showModal('SECTOR CLEARED',w.name+' CONQUERED',next.name+' unlocked. Entering a new sector resets your build.',[
        {glyph:next.symbol,color:next.accent,title:'ENTER '+next.name,desc:next.rooms+' rooms · Fresh start',action:()=>{beginSelectedWorld(completedIndex+1)}},
        {glyph:'⌂',color:'#72f6ff',title:'CAMPAIGN MAP',desc:'Choose a sector.',action:showWorldSelect}
      ]);
    }else{
      state='worldcomplete';
      showModal('CAMPAIGN COMPLETE','ALL CLEAR','Five sectors cleared. One very long commute. Replay the Explorer’s last call with I.G.P.A. in the Story Archive.',[{glyph:'↻',color:'#72f6ff',title:'PLAY AGAIN',desc:'Choose a sector and start a new run.',action:showWorldSelect},{glyph:'⌂',color:'#ffe38a',title:'MAIN MENU',desc:'Return to the title screen.',action:showMainMenu}]);
    }
  };
  const outro=worldOutroScenes[completedIndex];
  const showFinalEvidenceTransmission=()=>{
    if(lastWorld){
      const progress=saveData.storyProgress;
      progress.signalEnding=progress.signalLog?.thirteen?.index??null;
      const finale=signalEnding(withEvidence(campaignConvergenceScene,progress.recoveredFiles),progress.signalEnding);
      narrative.play(finale,{force:true,markSeen:true,onComplete:showWorldResult});
    }else if(campaignInterludes[completedIndex]){
      narrative.play(withEvidence(campaignInterludes[completedIndex],saveData.storyProgress.recoveredFiles),{force:true,markSeen:true,onComplete:showWorldResult});
    }else showWorldResult();
  };
  const showRecovered=()=>{
    const memo=recovered.shift();
    if(memo)narrative.play(loreRecovery(memo),{force:true,markSeen:false,onComplete:showRecovered});
    else showFinalEvidenceTransmission();
  };
  if(outro)narrative.play(outro,{force:true,markSeen:true,onComplete:showRecovered});else showRecovered();
}


const buildPanelNode=document.querySelector('.build-panel');
const buildPanelHome=buildPanelNode?.parentNode;
const buildPanelMarker=document.createComment('Current Build returns to its home outside the arena');
if(buildPanelNode&&buildPanelHome)buildPanelHome.insertBefore(buildPanelMarker,buildPanelNode);

function returnBuildPanelHome(){
  // Removing a hovered or focused perk need not fire mouseout or focusout.
  dismissTooltips();
  if(buildPanelNode&&buildPanelMarker.parentNode)buildPanelMarker.parentNode.insertBefore(buildPanelNode,buildPanelMarker.nextSibling);
  buildPanelNode?.classList.remove('pause-build-panel');
  $('orbitalCurrentStats')?.remove();
  $('orbitalEarnedPerks')?.remove();
}

// One entry per type and effective DEF, so branded enemies stay distinct.
function enemyDefensePanel(){
  const groups=new Map();
  const add=(target,name)=>{
    if(!target||target.hp<=0||target.dead||target.inactive)return;
    const def=enemyDefense(target),key=name+'|'+def;
    if(!groups.has(key))groups.set(key,{name,def,count:0,branded:def<target.armor});
    groups.get(key).count++;
  };
  if(blackHole&&!survival&&!drill)add(blackHole,bossDisplayName(blackHole));
  for(const enemy of enemies)add(enemy,(enemy.isElite?'Elite ':'')+enemy.type);
  if(!groups.size)return null;
  const panel=document.createElement('section');
  panel.className='enemy-defense-panel';
  const heading=document.createElement('h3');
  heading.textContent='ENEMY DEF';
  panel.append(heading);
  for(const {name,def,count,branded} of groups.values()){
    const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');
    label.textContent=name+(count>1?' ×'+count:'');
    value.textContent=def+' DEF';
    if(branded)value.className='shredded';
    row.append(label,value);
    panel.append(row);
  }
  return panel;
}

function showOrbitalBuild(){
  if(state!=='paused')return;
  const modal=$('modal');
  modal.className='modal build-modal';
  const pane=renderDeck(menuHeading('RUN PAUSED','ORBITAL BUILD','codex','buildBack','pause menu'));
  const spec=ascensions[core.id],path=spec.paths.find(([name])=>name===player.path);
  const active=[];
  if(player.ascension>=5)active.push(spec.awakening[1]);
  if(path)active.push(path[1]);
  if(path&&player.ascension>=15)active.push(path[2]);
  if(player.ascension>=20)active.push(spec.final[1]);
  pane.innerHTML=statusPanel(core,readCombatStatuses(statusPauseTime??performance.now()),readBossBuffs())+
   '<section class="path-summary"><strong>'+pathSummary()+'</strong><p>'+active.join(' ')+'</p>'+exclusiveBuildMarkup()+runReport()+'</section>';
  $('buildBack').onclick=()=>{returnBuildPanelHome();showPauseMenu()};
  if(buildPanelNode){
    pane.appendChild(buildPanelNode);
    buildPanelNode.classList.add('pause-build-panel');
    if(statsContent)statsContent.classList.remove('collapsed');
    if(statsToggle){statsToggle.textContent='− HIDE STATS';statsToggle.setAttribute('aria-expanded','true');}
  }
  let currentStats=$('orbitalCurrentStats');
  if(!currentStats){
    currentStats=document.createElement('section');
    currentStats.id='orbitalCurrentStats';
    currentStats.className='panel orbital-current-stats';
    currentStats.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';
    currentStats.innerHTML='<h3 style="margin:0 0 10px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">COMBAT STATS</h3><div id="orbitalCurrentStatsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px"></div>';
  }
  const statGrid=currentStats.querySelector('#orbitalCurrentStatsGrid');
  if(statGrid){
    const rows=[
      ['CORE',core?.name||'Unbound',core?.color||'#72f6ff'],
      ['ELEMENT',elementLabel(element?.name),element?.color||'#72f6ff'],
      ['BASE ATK',(BASE_ATK*(core?.dmg??1)).toFixed(1),'#ffe38a'],
      ['ATK BONUS',((Math.max(0,((player?.damage||0)/Math.max(1,BASE_ATK*(core?.dmg??1)))-1))*100).toFixed(1)+'%','#ffe38a'],
      ['CRIT CHANCE',Math.round((player?.critChance||0)*100)+'%','#ff9ed8'],
      ['CRIT DAMAGE',Math.round(((player?.critDamage||1)+(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=3?.05:0))*100)+'%','#ff9ed8'],
      ['ATK SPEED',(player?.fireRate||0).toFixed(2)+'/s','#72f6ff'],
      core?.id==='corvus'?['PHANTOM SCYTHES',String(2*(player.sideCannons||0)),core.color]:[core?.id==='nova'?'BEAMS':'PROJECTILES',String(core?.id==='nova'?2+Math.min(2,player.sideCannons||0):player?.shots||1),'#72f6ff'],
      ['PROJECTILE SPEED',Math.round(player?.shotSpeed||0),'#72f6ff'],
      ['MOVEMENT SPEED',Math.round(player?.speed||0),'#72f6ff'],
      ['BASE DEF',core.armor,'#8cecff'],
      ['TOTAL DEF',Number(((player.armor||0)+companionDefenseBonus()).toFixed(1)),'#8cecff'],
      ['DAMAGE REDUCTION (DEF)',Math.round(Math.min(.7,((player?.armor||0)+companionDefenseBonus())/100)*100)+'%','#8cecff'],
      ['HP',Math.ceil(player?.hp||0)+' / '+Math.ceil(player?.maxHp||0),'#ff789d'],
      ['ULTIMATE MASTERY',(ultLevel||0)+' / 5','#c29aff']
    ];
    if(core?.id==='corvus'){
      const boost=corvusHealingMultiplier()*companionHealingMultiplier();
      const rate=corvusLifestealRate()*100;
      const percent=value=>Number(value.toFixed(4))+'%';
      const effective=percent(rate*boost);
      rows.push(['INCOMING HEALING','+'+percent((boost-1)*100),'#83ffc5'],
        ['LIFESTEAL',percent(rate)+' base · '+effective+' effective',core.color],
        ['LIFESTEAL LIMIT',effective+' Max HP/s',core.color],
        ['SIPHON LIMIT',percent((player.siphonTime>0?4:2)*boost)+' Max HP',core.color]);
    }
    if(core?.id==='remielle')rows.push(['VOID BURST',(player?.voidflares||0)+' / '+(player?.maxVoidflares||3),core.color]);
    const weaponBonus=getVoidWeaponBonuses(saveData,core?.id||'');
    statGrid.innerHTML=rows.map(([label,value,color])=>'<div style="min-width:0;padding:9px 11px;background:linear-gradient(145deg,#111b2d,#0c1424);border:1px solid #263550;border-radius:7px"><div style="font-size:9px;letter-spacing:1px;color:#8799b7;margin-bottom:5px">'+label+'</div><strong style="font-size:13px;color:'+color+';overflow-wrap:anywhere;white-space:normal">'+value+'</strong></div>').join('');
    const defensePanel=enemyDefensePanel();
    if(defensePanel)statGrid.appendChild(defensePanel);
    if(weaponBonus.weapon){
      const accent=weaponBonus.weapon.color||'#72f6ff';
      const passive=weaponBonus.signaturePassive;
      const rankLabel='R'+weaponBonus.refinementLevel;
      const panel=document.createElement('section');
      panel.id='orbitalVoidWeaponPanel';
      panel.style.cssText='grid-column:1/-1;min-width:0;position:relative;overflow:hidden;margin-top:2px;padding:13px 15px 14px;background:linear-gradient(120deg,rgba(16,27,46,.98),rgba(10,17,31,.98));border:1px solid '+accent+'55;border-left:3px solid '+accent+';border-radius:8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.025)';
      panel.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px"><div style="min-width:0"><div style="font-size:9px;letter-spacing:1.5px;color:#8799b7;margin-bottom:4px">VOID WEAPON</div><div style="font-size:15px;font-weight:800;letter-spacing:.15px;color:'+accent+'">'+weaponBonus.weapon.name+'</div></div><span style="flex-shrink:0;padding:5px 8px;border:1px solid '+accent+'55;border-radius:5px;background:'+accent+'12;color:'+accent+';font-size:9px;font-weight:800;letter-spacing:1px">'+(passive?rankLabel:'STATS ONLY')+'</span></div>'+(passive?'<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px"><span style="width:5px;height:5px;border-radius:50%;background:'+accent+';box-shadow:0 0 8px '+accent+';flex-shrink:0"></span><span style="font-size:10px;letter-spacing:1.1px;color:#a9b8d2">'+(weaponBonus.weapon.category==='signature'?'SIGNATURE':'GENERAL')+' PASSIVE</span><strong style="font-size:12px;color:#f1f5ff">'+passive.name+'</strong></div><p style="margin:0;color:#b9c7df;font-size:12px;line-height:1.7;overflow-wrap:anywhere">'+highlightEffectNumbers(passive.description)+'</p>':'<p style="margin:0;color:#9aaac7;font-size:12px;line-height:1.6">Equip this weapon on '+(cores.find(c=>c.id===weaponBonus.weapon.signatureCoreId)?.name||'its matching core')+' to activate its passive.</p>');
      statGrid.appendChild(panel);
    }
  }
  if(currentStats.parentNode!==pane)pane.appendChild(currentStats);
  let earned=$('orbitalEarnedPerks');
  if(!earned){
    earned=document.createElement('section');
    earned.id='orbitalEarnedPerks';
    earned.className='panel orbital-earned-perks';
    earned.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;max-height:34vh;overflow:auto;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';
    earned.innerHTML='<h3 style="margin:0 0 4px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">PERKS THIS RUN</h3><div style="font-size:11px;color:#72819e;margin-bottom:6px">Tap, hover or focus a perk to see its effect and rank.</div><div id="orbitalEarnedPerksList"></div>';
  }
  const list=earned.querySelector('#orbitalEarnedPerksList');
  if(list){
    list.innerHTML=typeof perkRankMarkup==='function'?perkRankMarkup(false):'<div class="upgrade" style="color:#72819e">Perk details unavailable.</div>';
    const grid=list.querySelector('.perk-icon-grid');
    if(grid){
      grid.style.gridTemplateColumns='repeat(auto-fill,minmax(46px,1fr))';
      grid.style.gap='9px';
      grid.style.padding='8px 2px 12px';
    }
    earned.querySelector('h3').textContent='PERKS THIS RUN';
  }
  if(!earned.isConnected)pane.appendChild(earned);
}

function showFlightManual(returnState='paused'){
  settingsReturn=returnState;
  state='settings';
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal manual-modal';
  const touch=touchFlight();
  const manual=saveData.attackMode==='lmb';
  const stick=saveData.hud.leftHanded?'right':'left';
  const commands=[
    ['speed','Move',touch?'Drag':'WASD',touch?'Steer with the '+stick+' joystick. Push farther to fly faster.':'Use WASD to steer. Release to coast to a stop.'],
    ['attack','Basic Attack',manual?(touch?'Tap':'LMB'):'Auto',manual?
      (touch?'Tap to aim and fire.':'Left-click to aim and fire.')+' Hold to keep shooting.':'Fire at enemies in range. Choose Manual in Settings to aim.'],
    ['rapid','Dash',touch?'Dash':'Space','Dash in your last movement direction. Clear shots to gain 4 energy once per dash.'],
    ['fire','Core Skill',touch?'Skill':'E','Use your skill when the ring lights up to build energy.','skill'],
    ['sun','Ultimate',touch?'Ultimate':'Q','Cast at 100 energy. The gold ring tracks your progress.','ultimate'],
    ['shop','Stations',touch?'Tap':'E',touch?'Tap a nearby terminal to use it.':'Use E near a terminal. Q or R rerolls market offers or switches pages.'],
    ['void','Portals',touch?'Tap':'WASD',touch?'Tap a portal or steer into it.':'Fly into a portal or click to steer there.'],
    ['attack','Room Stats',touch?'Stats':'T','See damage dealt, damage taken and healing.'],
    ['void','Radar',touch?'Tap':'M',touch?'Tap to enlarge the map. Tap again to shrink it.':'Expand or collapse the map. Esc closes the map or stats.'],
    ['settings','Pause',touch?'Ⅱ':'Esc / P','Resume, check Orbital Build or change settings.']
  ];
  renderDeck(menuHeading('SETTINGS','FLIGHT MANUAL','codex','manualBack','settings'),
  '<div class="manual-keys">'+commands.map(([art,label,key,hint,action])=>
  `<article${action?' data-action="'+action+'"':''}>${icon(art,"✦")}<div><b>${label}</b><p>${hint}</p></div><kbd>${key}</kbd></article>`
  ).join('')+'</div><section class="manual-map"><h3>RADAR</h3><div><b>▲ You</b><b>● Hostile</b><b>● Hazard</b><b>◆ Objective</b></div><p>Follow the gold arrows. Stay outside the Singularity’s rings.</p></section><section class="manual-map"><h3>CURRENCY</h3><p>Spend Void Shards during this run at the Void Market or Void Forge. Keep Nexus Fragments between runs for permanent upgrades and Mystery Deliveries in the Void Shop.</p></section>');
  $('manualBack').onclick=()=>showSettings(returnState);
}


let cancelOverlayClose;
function hideModal(){
  dismissTooltips();
  const overlay=$('overlay'),modal=$('modal');
  if(overlay.classList.contains('hidden'))return;
  cancelOverlayClose?.();
  overlay.classList.remove('closing');
  void overlay.offsetWidth;
  overlay.classList.add('closing');
  const timer=setTimeout(finish,320);
  function cancel(){
    clearTimeout(timer);
    overlay.removeEventListener('animationend',onEnd);
    cancelOverlayClose=null;
  }
  function finish(){
    cancel();
    if(!overlay.classList.contains('closing'))return;
    overlay.classList.add('hidden');
    overlay.classList.remove('closing');
    // Hidden galleries can otherwise retain a portrait and an entire
    // roster of handlers for the duration of a run.
    modal.replaceChildren();
    modal.style.animation='';
  }
  function onEnd(e){
    if(e.target===overlay&&e.animationName==='uiOverlayOut')finish();
  }
  cancelOverlayClose=cancel;
  overlay.addEventListener('animationend',onEnd);
}

let statusPauseTime=null;
function pauseGame(){
  movement.clear();
  if(state==='paused'){restorePausedPage();return;}
  if(player&&core&&['playing','portal','station'].includes(state))saveRunCheckpoint();
  const nonPausable=['start','training-menu','tutorialcomplete','worldselect','settings','dead','menu','codex','storyarchive','cutscene','worldcomplete'];
  if(!player||nonPausable.includes(state))return;
  statusPauseTime=performance.now();
  pausedFrom=state;
  const overlay=$('overlay'),modal=$('modal');
  pausedOverlayVisible=!overlay.classList.contains('hidden')&&!overlay.classList.contains('closing');
  pausedModalClassName=modal.className;
  pausedPageNodes=pausedOverlayVisible?Array.from(modal.childNodes):null;
  state='paused';
  showPauseMenu()
}

function restorePausedPage(){
  if(statusPauseTime!==null)resumeStatusClocks(enemies,blackHole,statusPauseTime,performance.now());
  statusPauseTime=null;
  statusSampleTime=-Infinity;
  returnBuildPanelHome();
  state=pausedFrom;
  const overlay=$('overlay'),modal=$('modal');
  if(pausedOverlayVisible&&pausedPageNodes){
    modal.replaceChildren(...pausedPageNodes);
    modal.className=pausedModalClassName;
    overlay.classList.remove('hidden')
  }else hideModal();
  pausedPageNodes=null;
  pausedOverlayVisible=false;
  pausedModalClassName='';
  last=performance.now();
  if(pendingCoreSkill){pendingCoreSkill=false;if(state==='playing')useCoreSkill();}
}

function resumeGame(){restorePausedPage()}

function showPauseMenu(){
  if(drill){pauseTraining();return;}
  if(survival){pauseSurvival();return;}
  returnBuildPanelHome();
  showModal('RUN PAUSED',world().name,'',[
    {glyph:menuIcon('play'),color:'#72f6ff',title:'RESUME RUN',action:resumeGame},
    {glyph:'◈',color:'#ff9ed8',title:'ORBITAL BUILD',desc:'Stats, perks and active effects',action:showOrbitalBuild},
    {glyph:menuIcon('settings'),color:'#c29aff',title:'SETTINGS',action:()=>showSettings('paused')},
    {
      glyph:'↻',
      color:'#ffe38a',
      title:'RESTART RUN',
      desc:'Return to Room 1',
      action:()=>{
        confirmInGame('RESTART THIS RUN?','You’ll lose this build and checkpoint and start again in Room 1.','RESTART RUN',()=>{returnBuildPanelHome();saveData.campaignCheckpoint=null;persist();run++;start()},showPauseMenu,'CANCEL')
      }
    },
    {
      glyph:'⌂',
      color:'#72f6ff',
      title:'CAMPAIGN MAP',
      desc:'Save your run and leave',
      action:()=>{
        confirmInGame('SAVE AND LEAVE?',"Resume this run from the main menu.",'SAVE & LEAVE',()=>{saveRunCheckpoint();returnBuildPanelHome();showWorldSelect()},showPauseMenu,'STAY IN RUN')
      }
    }
  ]);
  $('modal').classList.add('pause-menu');
  const summary=document.createElement('div');
  summary.className='run-strip';
  summary.style.setProperty('--core',core?.color||'#72f6ff');
  summary.innerHTML=`<b>${core?.name||"Core"} · LV ${level}</b><span>ROOM ${room} / ${world().rooms}</span><span>${icon("heart","HP")} ${Math.ceil(player.hp)} / ${player.maxHp}</span><span>${icon("shield","Shield")} ${Math.ceil(currentShieldHp())}</span><span>${icon("shards","Shards")} ${shards}</span>`;
  $('modal').querySelector('.choices').before(summary);
}


function showSettings(returnState='paused'){
  settingsReturn=returnState;
  state='settings';
  $('overlay').classList.remove('hidden','closing');
  const settingsModal=$('modal');
  settingsModal.className='modal settings-modal';
  const {musicEnabled,sfxEnabled,musicVolume,sfxVolume}=saveData;
  renderDeck(menuHeading('VOID PROTOCOL','SETTINGS','settings','settingsBack',returnState==='paused'?'pause menu':'main menu'),`
 <div class="settings-grid"><section><h3>DISPLAY &amp; AUDIO</h3>
 <div class="setting-row ui-scale-row"><div style="flex:1;min-width:0"><b>INTERFACE SIZE</b><input id="uiScale" aria-label="UI size" type="range" min="80" max="150" step="10" value="${Math.round(saveData.uiScale*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="uiScaleValue">${Math.round(saveData.uiScale*100)}%</b></div>
 <div class="setting-row"><div><b>WEAPON ORBIT</b><br><span>Show your signature weapon in flight. Visual only.</span></div><button class="btn" id="shardToggle" aria-label="Show orbiting signature Void Weapon" aria-pressed="${saveData.showSignatureOrbit===true}">${saveData.showSignatureOrbit===true?'ON':'OFF'}</button></div>
 <div class="setting-row"><div><b>BACKGROUND MUSIC</b></div><button class="btn" id="musicToggle" aria-label="Background music" aria-pressed="${musicEnabled}">${musicEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div style="flex:1"><b>MUSIC VOLUME</b><input id="musicVolume" aria-label="Music volume" type="range" min="0" max="100" value="${Math.round(musicVolume*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="musicVolumeValue">${Math.round(musicVolume*100)}%</b></div>
 <div class="setting-row"><div><b>SOUND EFFECTS</b></div><button class="btn" id="sfxToggle" aria-label="Sound effects" aria-pressed="${sfxEnabled}">${sfxEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div style="flex:1"><b>SFX VOLUME</b><input id="sfxVolume" aria-label="Sound effects volume" type="range" min="0" max="100" value="${Math.round(sfxVolume*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="sfxVolumeValue">${Math.round(sfxVolume*100)}%</b></div>
 </section><section><h3>CONTROLS</h3>
 <div class="setting-row attack-setting">
  <b id="attackModeLabel">BASIC ATTACK</b>
  <div class="attack-modes" role="group" aria-labelledby="attackModeLabel" aria-describedby="attackModeHint">
   <button type="button" class="btn" id="attackAuto" aria-pressed="${saveData.attackMode!=='lmb'}">AUTO</button>
   <button type="button" class="btn" id="attackLmb" aria-pressed="${saveData.attackMode==='lmb'}">MANUAL</button>
  </div>
  <span id="attackModeHint" aria-live="polite"></span>
 </div>
 <div class="setting-row"><div><b>COMBAT HUD</b><br><span>Choose what appears during combat.</span></div><button class="btn" id="hudOpen">EDIT</button></div>
 <div class="setting-row"><div><b>FLIGHT MANUAL</b><br><span>Controls and radar</span></div><button class="btn" id="manualOpen">OPEN</button></div>
 <h3>ADVANCED</h3>
 <div class="setting-row"><div><b>DEVELOPER MODE</b><br><span>${developerMode?'Pulls, guarantees and core rank changes affect your regular save.':'Password required. Pulls and core rank changes affect your regular save.'}</span></div><button class="btn" id="developerModeToggle">${developerMode?'ON · EXIT':'OFF · ENABLE'}</button></div>
 ${developerMode?'<div class="setting-row"><div><b>MAX RANKS</b><br><span>Max out Void Weapons and core upgrades for this session.</span></div><button class="btn" id="maxDeveloperRanks">MAX ALL</button></div>':''}
 <div class="setting-row" id="developerPasswordPanel" style="display:none;flex-direction:column;align-items:stretch;gap:8px">
  <label for="developerPassword" style="font-size:11px;color:var(--muted)">DEVELOPER PASSWORD</label>
  <input id="developerPassword" type="password" autocomplete="off" spellcheck="false" placeholder="Enter password" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #3d5c7c;border-radius:4px;background:#080e1b;color:var(--text);font:inherit">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><button class="btn" id="developerPasswordSubmit">UNLOCK DEVELOPER MODE</button><small id="developerPasswordError" role="status" style="color:#ff9b9b"></small></div>
 </div>
 </section></div>`);
  function updateAttackMode(){
    const manual=saveData.attackMode==='lmb';
    $('attackAuto').setAttribute('aria-pressed',String(!manual));
    $('attackLmb').setAttribute('aria-pressed',String(manual));
    $('attackModeHint').textContent=manual?'Left-click or tap to aim and fire. Hold to keep shooting.':'Your core fires at enemies in range.';
  }
  for(const [button,mode] of [['attackAuto','auto'],['attackLmb','lmb']]){
    $(button).onclick=()=>{
      if(saveData.attackMode===mode)return;
      movement.clear();
      saveData.attackMode=mode;
      updateAttackMode();
      persist();
      sfx('ui');
    };
  }
  updateAttackMode();
  const shardToggle=$('shardToggle');
  shardToggle.onclick=()=>{
    const visible=saveData.showSignatureOrbit!==true;
    saveData.showSignatureOrbit=visible;
    shardToggle.setAttribute('aria-pressed',String(visible));
    shardToggle.textContent=visible?'ON':'OFF';
    persist();
    sfx('ui');
  };
  function saveAudio(){
    persist();
    audio.activate();
    audio.update();
  }
  for(const channel of ['music','sfx']){
    const toggle=$(channel+'Toggle'), enabled=channel+'Enabled', volume=channel+'Volume';
    toggle.onclick=()=>{
      saveData[enabled]=!saveData[enabled];
      toggle.setAttribute('aria-pressed',String(saveData[enabled]));
      toggle.textContent=saveData[enabled]?'ON':'OFF';
      saveAudio();
      if(channel==='sfx'&&saveData[enabled])sfx('ui');
    };
    $(volume).oninput=e=>{
      saveData[volume]=e.target.valueAsNumber/100;
      $(volume+'Value').textContent=e.target.value+'%';
      saveAudio();
    };
  }
  $('sfxVolume').onchange=()=>sfx('ui');
  $('uiScale').oninput=e=>{
    const scale=applyUiScale(Number(e.target.value)/100);
    saveData.uiScale=scale;
    persist();
    $('uiScaleValue').textContent=Math.round(scale*100)+'%';
  };
  $('hudOpen').onclick=()=>showHudSettings(returnState);
  $('manualOpen').onclick=()=>showFlightManual(returnState);
  $('developerModeToggle').onclick=()=>{
    // Keep the write guards active through the Survival pagehide handler.
    if(developerMode){window.location.reload();return;}
    const panel=$('developerPasswordPanel');
    if(panel)panel.style.display='flex';
    const input=$('developerPassword');
    const error=$('developerPasswordError');
    if(error)error.textContent='';
    if(input){input.value='';input.focus();}
  };
  if(developerMode)$('maxDeveloperRanks').onclick=()=>{
    for(const {id} of voidWeapons)saveData.voidWeaponRefinements[id]=MAX_VOID_WEAPON_REFINEMENT;
    for(const {id,max} of coreUpgradeDefs)saveData.coreUpgrades[id]=max;
    sfx('ui');
    notify('ALL WEAPONS AND CORE UPGRADES AT MAX RANK');
  };
  const submitDeveloperPassword=async()=>{
    const input=$('developerPassword'),error=$('developerPasswordError');
    if(!input||!error)return;
    if(!window.crypto?.subtle){error.textContent='This browser can’t verify the password.';return;}
    try{
      const bytes=new TextEncoder().encode(input.value);
      const digest=await window.crypto.subtle.digest('SHA-256',bytes);
      const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
      if(developerMode||state!=='settings'||$('developerPassword')!==input)return;
      if(hash===DEV_MODE_PASSWORD_SHA256){
        enableDeveloperMode();
        showSettings(returnState);
        notify('ALL CONTENT UNLOCKED · DEV SESSION');
      }else{input.value='';error.textContent='Incorrect password.';input.focus();}
    }catch(err){error.textContent='Could not verify password in this browser.';}
  };
  $('developerPasswordSubmit').onclick=submitDeveloperPassword;
  $('developerPassword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitDeveloperPassword();}});
  $('settingsBack').onclick=()=>{
    if(returnState==='paused'){state='paused';showPauseMenu()}else if(returnState==='start'){showMainMenu()}else{state='playing';hideModal()}
  };
}


// The chosen positions are slots, so rotating never leaves a button off screen.
function applyHudPreferences(){
  const screen=hud.flightStick.parentElement;
  const options=saveData.hud;
  screen.classList.toggle('left-handed',options.leftHanded);
  screen.classList.toggle('simple-hud',options.simple);
  screen.style.setProperty('--stick-scale',options.stick/100);
  screen.style.setProperty('--radar-scale',options.radar/100);
  screen.style.setProperty('--control-opacity',options.opacity/100);
  options.order.forEach((name,i)=>{hud[name+'Hud'].dataset.slot=i;});
}

function showHudSettings(returnState){
  const options=hudPreferences(saveData.hud);
  const touch=touchFlight()||touchPrompts.matches;
  const actions={dash:['speed','Dash'],skill:['fire','Skill'],ultimate:['sun','Ultimate']};
  const slider=(name,label,min,max)=>`<label class="hud-range"><span>${label}</span>
    <output for="hud-${name}"></output><input id="hud-${name}" type="range" min="${min}" max="${max}" step="5" data-range="${name}"></label>`;
  const toggle=(name,label)=>`<button type="button" class="hud-switch" data-toggle="${name}">${label}<span aria-hidden="true"></span></button>`;
  $('modal').className='modal hud-settings';
  const pane=renderDeck(menuHeading('SETTINGS','COMBAT HUD','settings','hudBack','settings'),`
    <div class="hud-editor">
      <div class="hud-sample">
        <div class="hud-view ${touch?'touch-view':'pc-view'}">
          <div class="sample-mission"><b>ASHEN REACH</b><span>Destroy the Singularity</span><small>ROOM 01 / 20</small></div>
          <div class="sample-radar" aria-hidden="true"></div>
          <div class="sample-pilot" aria-hidden="true">${icon('speed','✦')}</div>
          ${touch?'<div class="sample-stick" aria-hidden="true"></div>':'<div class="sample-hp" aria-hidden="true">HP <i></i></div>'}
          <div class="sample-actions">${[0,1,2].map(i=>`<button type="button" data-index="${i}" ${touch?'':'disabled'}></button>`).join('')}</div>
        </div>
        <p role="status" class="hud-hint"></p>
      </div>
      <div class="hud-fields">
        ${toggle('simple','Simplified HUD')}
        <p>Show only critical hits and damage you take. Hide extra room details.</p>
        ${toggle('banter','In-run banter')}
        ${slider('radar','Radar size',80,120)}
        ${slider('opacity','Control opacity',50,100)}
        ${touch?toggle('leftHanded','Left-handed mode')+slider('stick','Joystick size',80,120):''}
        <div class="hud-editor-actions"><button type="button" class="btn" id="hudReset">RESET</button>
        <button type="button" class="btn" id="hudApply">APPLY</button></div>
      </div>
    </div>`);
  const view=pane.querySelector('.hud-view'),hint=pane.querySelector('.hud-hint');
  const buttons=[...pane.querySelectorAll('[data-index]')];
  const sliders=pane.querySelectorAll('[data-range]'),toggles=pane.querySelectorAll('[data-toggle]');
  let selected=-1;
  function updateRanges(){
    for(const input of sliders){
      const name=input.dataset.range;
      input.value=options[name];
      input.previousElementSibling.value=options[name]+'%';
      view.style.setProperty('--sample-'+name,options[name]/100);
    }
  }
  function preview(){
    updateRanges();
    view.classList.toggle('mirror',touch&&options.leftHanded);
    view.classList.toggle('simple',options.simple);
    for(const button of toggles)button.setAttribute('aria-pressed',options[button.dataset.toggle]);
    buttons.forEach((button,i)=>{
      const id=touch?options.order[i]:['dash','skill','ultimate'][i];
      const [art,label]=actions[id];
      button.dataset.action=id;
      button.innerHTML=icon(art,'')+'<b>'+label+'</b>'+(touch?'':'<kbd>'+['SPACE','E','Q'][i]+'</kbd>');
      if(touch)button.setAttribute('aria-pressed',i===selected);
    });
    hint.textContent=!touch?'Use Space, E and Q in combat.':selected<0?'Tap two actions in the preview to swap them.':
      actions[options.order[selected]][1]+' selected. Tap another action to swap.';
  }
  for(const input of sliders)input.oninput=()=>{
    options[input.dataset.range]=input.valueAsNumber;
    updateRanges();
  };
  for(const button of toggles)button.onclick=()=>{
    const name=button.dataset.toggle;
    options[name]=!options[name];
    preview();
  };
  if(touch)buttons.forEach((button,i)=>{
    button.onclick=()=>{
      if(selected<0)selected=i;
      else{
        [options.order[selected],options.order[i]]=[options.order[i],options.order[selected]];
        selected=-1;
      }
      preview();
    };
  });
  $('hudReset').onclick=()=>{
    Object.assign(options,hudPreferences());
    selected=-1;
    preview();
  };
  $('hudBack').onclick=()=>showSettings(returnState);
  $('hudApply').onclick=()=>{
    saveData.hud=hudPreferences(options);
    applyHudPreferences();
    persist();
    sfx('ui');
    showSettings(returnState);
  };
  preview();
}


function forgeOptions(){
  const owned=[];
  const add=(id,title,glyph,color,rank,maxRank,cost,desc,apply)=>{
    if(rank>0&&rank<maxRank&&perkAvailable({title}))owned.push({id,title,glyph,color,rank,maxRank,cost:cost+rank*20,desc,apply})
  };
  for(const p of createGeneralPerks()){
    const rank=Number(p.rank?.()||0),max=Number(typeof p.maxRank==='function'?p.maxRank():p.maxRank??99);
    if(rank>0&&rank<max)add(p.id,p.title,p.glyph,p.color,rank,max,30,p.desc,()=>p.action());
  }
  const count=n=>buildCount(n.toUpperCase());
  add('overcharged','OVERCHARGED PHOTONS','✦','#ffe38a',perkRank('OVERCHARGED PHOTONS'),5,35,'Gain 2.2 ATK.',()=>{player.damage+=2.2;build.push('Overcharged Photons')});
  add('predictive','PREDICTIVE TARGETING','◎','#d2a0ff',perkRank('PREDICTIVE TARGETING'),10,30,'Critical chance +5% per rank.',()=>{
    player.predictiveTargetingRank=Math.min(10,(player.predictiveTargetingRank||0)+1);
    player.critChance=perkStat(player.critChance||0,.05,.75);
    build.push('Predictive Targeting')
  });
  add('plating','REACTIVE PLATING','⬡','#83ffc5',perkRank('REACTIVE PLATING'),5,35,core.id==='corvus'?'+18 Max HP.':'Gain 18 Max HP and heal 18 HP.',()=>{player.maxHp+=18;restoreHull(18);build.push('Reactive Plating')});
  add('cycle','ACCELERATED CYCLE','»','#72f6ff',perkRank('ACCELERATED CYCLE'),5,35,'Attack 15% faster.',()=>{boostAttackRate(player,1.15);build.push('Accelerated Cycle')});
  add('ultimate','ULTIMATE MASTERY','✹','#c29aff',ultLevel,5,40,coreTactics[core.id].qRank,()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)});
  add('piercing','PIERCING PHOTONS','↠','#9deaff',player.pierce||0,4,35,'Shots pierce one additional enemy per rank.',()=>{player.pierce=Math.min(4,(player.pierce||0)+1);build.push('Piercing Photons')});
  add('siphon','VOID SIPHON','♥','#ff79b8',Math.floor((player.lifeSiphon||0)/2),5,35,'Heal 2 HP per rank on kill. Cooldown: 0.5s.',()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')});
  add('sidecannons','SIDE CANNONS','⊣','#72f6ff',player.sideCannons||0,2,50,core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.',()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')});
  add('missiles','MISSILE SALVO','➤','#d2a0ff',player.autoMissiles||0,3,55,'Launch homing missiles more frequently.',()=>{
    player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
    player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);
    build.push('Missile Salvo '+player.autoMissiles)
  });
  add('ricochet','RICOCHET CIRCUIT','↗','#ff9ed8',player.ricochet||0,3,50,'Attacks bounce to additional nearby enemies.',()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')});
  add('chain','CHAIN LIGHTNING','ϟ','#ffe875',player.chainLightning||0,3,50,'Chain attacks jump to additional enemies.',()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')});
  add('critical','CRITICAL PAYLOAD','✹','#ffe875',perkRank('CRITICAL PAYLOAD'),7,35,'Critical hits deal 25% more damage.',()=>{player.critDamage=(player.critDamage||1.8)+.25;build.push('Critical Payload')});
  add('salvage','SALVAGE PROTOCOL','⬡','#ffe38a',player.shardBonus||0,5,30,'Gain additional Void Shards from enemy kills.',()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')});
  return owned;
}

function buildCount(label){return build.filter(x=>x.toUpperCase().includes(label.toUpperCase())).length}

function marketRank(id){
  switch(id){
  case'repair':return 0;
  case'damage':return buildCount('OVERCHARGED PHOTONS')+buildCount('DENSE PHOTONS');
  case'rate':return buildCount('ACCELERATED CYCLE')+buildCount('RAPID PULSAR');
  case'hull':return buildCount('REACTIVE PLATING')+buildCount('REINFORCED SHELL');
  case'resonance':return perkRank('CORE RESONANCE');
  case'sidecannons':return player.sideCannons||0;
  case'missilesalvo':return player.autoMissiles||0;
  case'ultimate':return ultLevel;
  case'pierce':return player.pierce||0;
  case'siphon':return Math.floor((player.lifeSiphon||0)/2);
  case'ricochet':return player.ricochet||0;
  case'chain':return player.chainLightning||0;
  case'critpayload':return perkRank('CRITICAL PAYLOAD');
  case'salvage':return player.shardBonus||0;
  case'capacitor':return Math.floor((player.energyOnKill||0)/2);
  case'magnetar':return Math.max(0,Math.round(((player.magnet||55)-55)/45));
  case'pulse':return Math.ceil((player.pulseAura||0)/24);
  case'glass':return buildCount('GLASS CANNON');
  case'cooldown':return player?.cooldownReduction||0;
  default:return 0
  }
}

function perkRankMarkup(showMilestones=true){
  const summary=showMilestones?exclusiveBuildMarkup():'';
  const rows=[
    ...newPerks.map(p=>[p.title,player[p.field]||0,p.glyph,p.desc]),
    ['Overcharged Photons',buildCount('OVERCHARGED PHOTONS'),'✦','ATK +2.2 per rank.'],
    ['Homing Guidance',perkRank('HOMING GUIDANCE'),'◎','Basic attacks and side cannon shots home in on enemies.'],
    ['Predictive Targeting',perkRank('PREDICTIVE TARGETING'),'◎','Critical chance +5% per rank.'],
    ['Reactive Plating',buildCount('REACTIVE PLATING'),'⬡',core.id==='corvus'?'+18 Max HP per rank.':'Max HP +18 and restore 18 HP per rank.'],
    ['Reinforced Shell',buildCount('REINFORCED SHELL'),'⬢',core.id==='corvus'?'Room reward · +10 Max HP. Market · +20 Max HP.':'Room reward · +10 Max HP and restore 35 HP. Market · +20 Max HP and restore 20 HP.'],
    ['Dense Photons',buildCount('DENSE PHOTONS'),'✦','Gain 3 ATK as a room reward or 2 ATK at the Void Market.'],
    ['Accelerated Cycle',buildCount('ACCELERATED CYCLE'),'»','Attack speed +15% per rank.'],
    ['Rapid Pulsar',buildCount('RAPID PULSAR'),'ϟ','Attack speed +25% as a room reward or +18% at the Void Market.'],
    ['Kinetic Drive',buildCount('KINETIC DRIVE'),'➤','Movement speed +10% and attack speed +8% per rank.'],
    ['Ultimate Mastery',ultLevel,'✹',coreTactics[core.id].qRank],
    ['Piercing Photons',core?.id==='nova'?0:player.pierce||0,'↠','Shots pierce additional enemies.'],
    ['Void Siphon',Math.floor((player.lifeSiphon||0)/2),'♥','Heal 2 HP per rank on kill. Cooldown: 0.5s.'],
    ['Side Cannons',player.sideCannons||0,'⊣',core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.'],
    ['Missile Salvo',player.autoMissiles||0,'➤','Fire homing missiles every 5s, 3.8s or 2.8s by rank.'],
    ['Ricochet Circuit',player.ricochet||0,'↗','Attacks bounce for 65% damage. Each rank adds a bounce.'],
    ['Chain Lightning',player.chainLightning||0,'ϟ','Hits chain for 55% damage. Each rank adds a target.'],
    ['Critical Payload',perkRank('CRITICAL PAYLOAD'),'✹','Critical damage +25% per rank.'],
    ['Salvage Protocol',player.shardBonus||0,'⬡','Gain 1 extra Void Shard per kill per rank.'],
    ['Capacitor Killchain',Math.floor((player.energyOnKill||0)/2),'ϟ','Gain 2 extra energy per kill per rank.'],
    ['Magnetar Field',Math.max(0,Math.round(((player.magnet||55)-55)/45)),'◎',perkDescriptions.magnetarField],
    ['Pulse Reactor',perkRank('PULSE REACTOR'),'✺',perkDescriptions.pulseReactor],
    ['Phase Reserve',perkRank('PHASE RESERVE'),'◇','Store 1 more dash. Charges refill one at a time.'],
    ['Afterglow Capacitor',perkRank('AFTERGLOW CAPACITOR'),'✹','Recover 8 energy per rank after using your ultimate.'],
    ['Salvage Dividend',perkRank('SALVAGE DIVIDEND'),'⬡','Earn 10% more Void Shards per rank.'],
    ['Last Stand',perkRank('LAST STAND'),'♥','At 35% HP or less, deal 15% more damage per rank.'],
    ['Phase Momentum',perkRank('PHASE MOMENTUM'),'➤','Dash to gain 10% more damage per rank for 2.5s.'],
    ['Repair Matrix',perkRank('REPAIR MATRIX'),'✚','Restore 8 HP per rank after each room or Survival wave.'],
    ['Critical Battery',perkRank('CRITICAL BATTERY'),'ϟ','Critical hits restore 2 energy per rank. Cooldown: 0.4s.'],
    ['Singularity Hunter',perkRank('SINGULARITY HUNTER'),'◉','Deal 12% more damage per rank to singularities and bosses.'],
    ['Aegis Circuit',perkRank('AEGIS CIRCUIT'),'⬢','After DEF reduces a hit, take 8% less damage per rank.'],
    ['Overclock Relay',perkRank('OVERCLOCK RELAY'),'»','Attack faster as energy builds, up to +8% speed per rank.'],
    ['Light Field',player.lightField||0,'☼','Damage nearby enemies every 0.3s. Each rank increases range and damage.'],
    ['Prism Flight: Swift Current',player.phaseFlowCadence||0,'✧','Prism Flight strikes occur 12% faster per rank.'],
    ['Prism Flight: Lasting Radiance',player.phaseFlowDuration||0,'✧','Prism Flight lasts 0.8s longer per rank.'],
    ['Prism Flight: Prism Echo',player.phaseFlowPower||0,'✧','Prism Flight strikes and every third basic attack deal 18% more damage per rank.'],
    ['Prism Flight: Multiplicity',player.phaseFlowExtraStrikes||0,'✧','Each Prism Flight pulse fires 1 extra strike per rank.'],
    ['Core Skill Mastery',player.skillLevel||0,'✦',coreTactics[core.id].eRank],
    ['Infernal Conflux',player.emberSkillRelic||0,'♨',perkDescriptions.infernalConflux],
    ['Absolute Aegis',player.frostSkillRelic||0,'❄',perkDescriptions.absoluteAegis],
    ['Black Sun Catalyst',player.novaSkillRelic||0,'◉','Black Sun lasts 0.4s longer and deals 8% more periodic damage per rank.'],
    ['Daybreak Chorus',player.remielleSkillRelic||0,'✧','Each rank adds 22% Prism Flight damage and 0.7s of flight.'],
    ['Worldtree Protocol',perkRank('NATURE: WORLDTREE PROTOCOL'),'❧','Verdant Overdrive lasts 3s longer and attack drones deal 20% more damage per rank.'],
    ['Evergreen Covenant',player.natureEvergreenCovenant?1:0,'✧','Each active drone adds 6% damage and 4% damage reduction.'],
    ['Temporal Compression',player.cooldownReduction||0,'◷','Reduce core skill, dash and Missile Salvo cooldowns by 10% per rank.'],
    ['Glass Cannon',buildCount('GLASS CANNON'),'⚔','ATK +35%, but Max HP -12 per rank.'],
    ...coreRelics.map(p=>[p.title,player[p.field]||0,p.glyph,p.desc]),
    ['Pyre Cascade',player.pyreCascade||0,'♨','Burn damage +15% per rank.'],
    ['Gravitational Lens',perkRank('AETHER: GRAVITATIONAL LENS'),'◉','Singularity fields pull ordinary enemies 18% harder per rank.']
  ];
  const active=rows.filter(([,rank])=>Number(rank)>0);
  const normalize=value=>String(value||'').replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*[·:]\s*/i,'').replace(/\s+\d+$/,'').replace(/\s+/g,' ').trim().toUpperCase();
  const variants=value=>{
    const full=normalize(value);
    const tail=full.includes(':')?full.slice(full.lastIndexOf(':')+1).trim():full;
    return [...new Set([full,tail])];
  };
  const extraMap=new Map();
  for(const raw of (build||[])){
    if(/^LIGHT RESONANCE$/i.test(raw))continue;
    const label=String(raw||'').trim().replace(/^MARKET:\s*/i,'').replace(/^LV\s*\d+\s*·\s*/i,'').replace(/\s+\d+$/,'').trim();
    if(!label)continue;
    const labelVariants=variants(label);
    if(active.some(([name])=>variants(name).some(v=>labelVariants.includes(v))))continue;
    const codex=PERKCODEXDATA.find(([title])=>variants(title).some(v=>labelVariants.includes(v)));
    const display=codex?codex[0]:label;
    const key=normalize(display);
    const rank=PERK_MAX_RANK[key]?Math.min(perkRank(key),PERK_MAX_RANK[key]):0;
    if(!extraMap.has(key))extraMap.set(key,{name:display,glyph:codex?.[1]||'✦',desc:codex?.[2]||'Acquired this run.',rank:rank||'✓'});
  }
  const extras=[...extraMap.values()];
  const displayRows=[
    ...active.map(([name,rank,glyph,desc])=>({name,rank,glyph,desc,acquired:false})),
    ...extras.map(({name,rank,glyph,desc})=>({name,rank,glyph,desc,acquired:rank==='✓'}))
  ];
  if(!displayRows.length)return summary+'<div class="upgrade" style="color:#72819e">No perks acquired yet.</div>';
  const colorFor=name=>/NATURE|WORLDTREE|EVERGREEN|SYMBIOSIS|ROOT NETWORK|PREDATOR BLOOM|SEEDLING/i.test(name)?'#70e58a':/FLASH|LIGHTNING|STORM CIRCUIT|LIVE WIRE|THUNDER GOD|STATIC OVERLOAD|NERVOUS SYSTEM|CAPACITOR CASCADE/i.test(name)?'#ffe875':/EMBER|PYRE|CINDER|INFERNAL CONFLUX/i.test(name)?'#ff9b68':/FROST|CRYSTAL|AEGIS|SHATTER/i.test(name)?'#8cecff':/AURALIS|PRISM FLIGHT|DAYBREAK CHORUS|LUMINOUS WINGS/i.test(name)?'#fff1f7':/PRISMATIC OVERDRIVE|PRISM:|SPECTRUM/i.test(name)?'#899aff':/NOVA|SUPERNOVA/i.test(name)?'#c29aff':'#ffe38a';
  return summary+'<div class="perk-icon-grid">'+displayRows.map(({name,rank,glyph,desc,acquired})=>{
    const color=colorFor(name);
    const rankLabel=acquired?'Acquired this run':('rank '+rank);
    const safeName=String(name).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const safeDesc=String(desc).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    return '<div class="perk-icon-item" tabindex="0" style="--perk-color:'+color+'" aria-label="'+safeName+', '+rankLabel+'. '+safeDesc+'"><span class="perk-icon-glyph">'+perkIcon(glyph,name,core?.id)+'</span><span class="perk-icon-rank">'+rank+'</span><span class="perk-hover-card"><b>'+safeName+'</b><em>'+(acquired?'ACQUIRED':('Rank '+rank))+'</em><span>'+safeDesc+'</span></span></div>';
  }).join('')+'</div>';
}

function marketCost(baseCost,rank=0){
  const progression=survival?1+.025*(survival.wave-1):1.2+Math.max(0,room-1)*.01+Math.max(0,currentWorld)*.08;
  return Math.ceil((baseCost+rank*15)*progression)
}

function marketItems(sold=[]){
  const items=[
    {id:'repair',title:'HP REPAIR',glyph:'✚',color:'#83ffc5',cost:20,desc:'Restore 35 HP.',buy:()=>{restoreHull(35)}},
    {id:'damage',title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',cost:35,rank:()=>marketRank('damage'),maxRank:5,desc:'ATK +2.',buy:()=>{player.damage+=2;build.push('Market: Dense photons')}},
    {id:'rate',title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',cost:30,rank:()=>marketRank('rate'),maxRank:5,desc:'Attack speed +18%.',buy:()=>{boostAttackRate(player,1.18);build.push('Market: Rapid pulsar')}},
    {id:'hull',title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',cost:30,rank:()=>marketRank('hull'),maxRank:5,desc:core.id==='corvus'?'+20 Max HP.':'Gain 20 Max HP and restore 20 HP.',buy:()=>{player.maxHp+=20;restoreHull(20);build.push('Market: Reinforced shell')}},
    {
      id:'resonance',
      title:'AURALIS: CORE RESONANCE',
      glyph:'☼',
      color:'#fff1f7',
      cost:60,
      rank:()=>marketRank('resonance'),
      maxRank:5,
      desc:relicByTitle.get('AURALIS: CORE RESONANCE').desc,
      buy:()=>makeRunPerk(relicByTitle.get('AURALIS: CORE RESONANCE')).action()
    },
    {
      id:'sidecannons',
      title:'SIDE CANNONS',
      glyph:'⊣',
      color:'#72f6ff',
      cost:65,
      rank:()=>marketRank('sidecannons'),
      maxRank:2,
      desc:core?.id==='flash'?flashCannonDescription:core?.id==='corvus'?phantomDescription:'Add 2 side cannons per rank. Aether gains 1 beam per rank. Auralis fires light lances.',
      buy:()=>{player.sideCannons=Math.min(2,(player.sideCannons||0)+1);build.push('Side Cannons')}
    },
    {
      id:'missilesalvo',
      title:'MISSILE SALVO',
      glyph:'➤',
      color:'#d2a0ff',
      cost:70,
      rank:()=>marketRank('missilesalvo'),
      maxRank:3,
      desc:'Fire homing missiles every 5s, 3.8s or 2.8s by rank.',
      buy:()=>{
        player.autoMissiles=Math.min(3,(player.autoMissiles||0)+1);
        player.autoMissileTimer=Math.min(player.autoMissileTimer||4,1);
        build.push('Missile Salvo '+player.autoMissiles)
      }
    },
    {
      id:'ultimate',
      title:'ULTIMATE MASTERY',
      glyph:'✹',
      color:core?.color||'#c29aff',
      cost:55,
      rank:()=>ultLevel,
      maxRank:5,
      desc:coreTactics[core.id].qRank,
      buy:()=>{ultLevel=getUltimateMasteryRank(ultLevel+1);build.push('Ultimate Mastery '+ultLevel)}
    },
    {id:'pierce',title:'PIERCING PHOTONS',glyph:'↠',color:'#72f6ff',cost:45,rank:()=>marketRank('pierce'),maxRank:4,desc:'Shots pierce 1 more enemy.',buy:()=>{player.pierce=Math.min(4,(player.pierce||0)+1);build.push('Piercing Photons')}},
    {
      id:'siphon',
      title:'VOID SIPHON',
      glyph:'♥',
      color:'#ff79b8',
      cost:45,
      rank:()=>marketRank('siphon'),
      maxRank:5,
      desc:'Heal 2 HP per rank on kill. Cooldown: 0.5s.',
      buy:()=>{player.lifeSiphon=(player.lifeSiphon||0)+2;build.push('Void Siphon')}
    },
    {
      id:'ricochet',
      title:'RICOCHET CIRCUIT',
      glyph:'↗',
      color:'#72f6ff',
      cost:65,
      rank:()=>marketRank('ricochet'),
      maxRank:3,
      desc:'Shots bounce to 1 more enemy per rank for 65% damage.',
      buy:()=>{player.ricochet=Math.min(3,(player.ricochet||0)+1);build.push('Ricochet Circuit')}
    },
    {
      id:'chain',
      title:'CHAIN LIGHTNING',
      glyph:'ϟ',
      color:'#ffe875',
      cost:65,
      rank:()=>marketRank('chain'),
      maxRank:3,
      desc:'Hits chain to 1 more enemy per rank for 55% damage.',
      buy:()=>{player.chainLightning=Math.min(3,(player.chainLightning||0)+1);build.push('Chain Lightning')}
    },
    {
      id:'critpayload',
      title:'CRITICAL PAYLOAD',
      glyph:'✹',
      color:'#ffe38a',
      cost:55,
      rank:()=>marketRank('critpayload'),
      maxRank:7,
      desc:'Critical hits deal 25% more damage.',
      buy:()=>{player.critDamage=perkStat(player.critDamage,.25,3.5);build.push('Critical Payload')}
    },
    {id:'salvage',title:'SALVAGE PROTOCOL',glyph:'⬡',color:'#ffe38a',cost:50,rank:()=>marketRank('salvage'),maxRank:5,desc:'Gain 1 extra Void Shard per kill.',buy:()=>{player.shardBonus=(player.shardBonus||0)+1;build.push('Salvage Protocol')}},
    {
      id:'capacitor',
      title:'CAPACITOR KILLCHAIN',
      glyph:'ϟ',
      color:'#c29aff',
      cost:55,
      rank:()=>marketRank('capacitor'),
      maxRank:5,
      desc:'Gain 2 extra energy per kill.',
      buy:()=>{player.energyOnKill=(player.energyOnKill||0)+2;build.push('Capacitor Killchain')}
    },
    {id:'magnetar',title:'MAGNETAR FIELD',glyph:'◎',color:'#ff79b8',cost:45,rank:()=>marketRank('magnetar'),maxRank:5,desc:perkDescriptions.magnetarField,buy:()=>{player.magnet=(player.magnet||55)+45;build.push('Magnetar Field')}},
    {
      id:'pulse',
      title:'PULSE REACTOR',
      glyph:'✺',
      color:'#72f6ff',
      cost:70,
      rank:()=>marketRank('pulse'),
      maxRank:8,
      desc:perkDescriptions.pulseReactor,
      buy:()=>{
        player.pulseAura=Math.min(170,(player.pulseAura||0)+24);
        player.pulseTimer=Math.min(player.pulseTimer||2.25,1);
        build.push('Pulse Reactor')
      }
    },
    {
      id:'lightfield',
      title:'LIGHT FIELD',
      glyph:'☼',
      color:'#fff0a8',
      cost:65,
      rank:()=>player.lightField||0,
      maxRank:3,
      desc:'Damage nearby enemies every 0.3s. Each rank increases range and damage.',
      buy:()=>{
        player.lightField=Math.min(3,(player.lightField||0)+1);
        player.lightFieldTimer=0;
        build.push('Light Field '+player.lightField)
      }
    },
    {
      id:'cooldown',
      title:'TEMPORAL COMPRESSION',
      glyph:'◷',
      color:'#9deaff',
      cost:55,
      rank:()=>marketRank('cooldown'),
      maxRank:3,
      desc:'Reduce core skill, dash and Missile Salvo cooldowns by 10% per rank.',
      buy:()=>{
        player.cooldownReduction=Math.min(3,(player.cooldownReduction||0)+1);
        build.push('Temporal Compression '+player.cooldownReduction)
      }
    },
    {
      id:'glass',
      title:'GLASS CANNON',
      glyph:'⚔',
      color:'#ff5a36',
      cost:45,
      rank:()=>marketRank('glass'),
      maxRank:3,
      desc:'ATK +35%, Max HP -12.',
      buy:()=>{
        player.damage*=1.35;
        player.maxHp=Math.max(30,player.maxHp-12);
        player.hp=Math.min(player.hp,player.maxHp);
        build.push('Glass Cannon')
      }
    }
  ];
  // Keep a sold terminal in place on reload even if the purchase capped its rank.
  // Keep existing prices and saved stock IDs. Fill gaps from both reward pools.
  const stocked=new Set(items.map(item=>item.title));
  const levels=levelPerks();
  for(const perk of [...createGeneralPerks(),...levels,...roomPerks(levels)]){
    const {title}=perk;
    if(perkOwner(title)||stocked.has(title))continue;
    stocked.add(title);
    items.push({
      ...perk,
      id:perk.id??title.toLowerCase().replaceAll(' ','-'),
      cost:perk.cost??45,
      rank:perk.rank??(()=>perkRank(title)),
      maxRank:perk.maxRank??perkMaxRank(title),
      buy:()=>grantPerk(build,perk)
    });
  }
  return items.filter(it=>sold.includes(it.id)||(perkAvailable(it)&&!(core?.id==='flash'&&it.id==='chain')));
}

// Use the same exclusive pool and effects in both reward paths. Room
// rewards retain their stronger variants of the three basic stat cards.
function roomPerks(levels=levelPerks()){
  const variants=new Set(['OVERCHARGED PHOTONS','ACCELERATED CYCLE','REACTIVE PLATING']);
  const options=levels.filter(o=>!variants.has(o.title));
  options.push(
  {title:'DENSE PHOTONS',glyph:'✦',color:'#ffe38a',desc:'ATK +3.',action:()=>player.damage+=3},
  {title:'RAPID PULSAR',glyph:'»',color:'#72f6ff',desc:'Attack speed +25%.',action:()=>boostAttackRate(player,1.25)},
  {title:'REINFORCED SHELL',glyph:'⬡',color:'#83ffc5',desc:core.id==='corvus'?'+10 Max HP.':'Restore 35 HP and gain 10 Max HP.',action:()=>{player.maxHp+=10;restoreHull(35)}},
  {title:'ARMOR MATRIX',glyph:'▦',color:'#83ffc5',desc:'Gain 8 DEF, up to 70.',action:()=>player.armor=perkStat(player.armor,8,70)},
  {
    title:'PHASE DRIVE',
    glyph:'➤',
    color:'#ff8fcb',
    desc:'Move 12% faster and reduce base dash cooldown by 0.55s.',
    action:()=>{
      player.speed*=1.12;
      player.dashPower=Math.min(3,player.dashPower+1);
    }
  }
  );
  return options;
}

function chooseUpgrade(fork){
  const pool=roomPerks();
  fork.offers??=randomPerks(pool,3).map(p=>p.title);
  return fork.offers.map(title=>pool.find(p=>p.title===title)).filter(Boolean);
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
  paintSprite(canvas,g=>drawSprite(g,canvas.width,canvas.height));
  renderSpriteCache.set(cacheKey,canvas);
  return canvas;
}
const wellSprites=new Map();
function wellSprite(w){
  if(!wellSprites.has(w.id))wellSprites.set(w.id,buildWell(w.accent));
  return wellSprites.get(w.id);
}

// Generate only this pilot's combat art. Reuse the normal sprite recipes so
// a timed-out load can finish on demand without duplicating any frames.
function* flightSprites(id,tier){
  const art=coreArtForTier(coreMedia,id,tier);
  if(reducedMotion.matches&&art)yield art.pose(0,true);
  else if(art?.warmup)yield* art.warmup();
  yield coreMedia.effects.get(id);
  if(saveData.equippedVoidWeapons?.[id])yield coreMedia.signatures.get(id);
  if(id==='ember')yield coreMedia.art?.get(id)?.flame;
  if(currentWorld===-1)yield coreMedia.drones;
}

async function warmFlightArt(id,tier,current){
  const pilot=coreMedia.art?.get(id);
  if(pilot?.prepare)await pilot.prepare();
  if(!current())return;
  let start=performance.now();
  const steps=flightSprites(id,tier);
  while(!steps.next().done){
    if(performance.now()-start<6)continue;
    // Use a task boundary so input, painting and the load deadline can run.
    if(window.scheduler?.yield)await window.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    if(!current())return;
    start=performance.now();
  }
}


// A run owns one set of graphics. Pause, upgrades and in-run settings
// overlay that same arena, so resuming them never rebuilds it.
const menuScreens=new Set(['start','patchNotes','credits','survivalMenu','voidShop','voidWeaponDelivery',
  'training-menu','worldselect','worldloading','coreselect','weapon-inventory','companion-inventory']);
let graphicsScreen=null,loadingSector=null,guidePortrait=null;
const portraitObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target!==guidePortrait)continue;
    guidePortrait.offscreen=!entry.isIntersecting;
    refreshGuidePortrait();
  }
}):null;
// Keep the static form visible until the selected loop has decoded. There
// is no live sprite atlas or full-frame canvas repaint on these pages.
let guideJob=null;
function refreshGuidePortrait(){
  const host=guidePortrait,id=host?.dataset?.core;
  const url=id&&!host.offscreen&&!document.hidden&&!reducedMotion.matches
    ?'assets/codex/portraits/'+id+'-'+host.dataset.tier+'.webp'+(id==='corvus'?'?v=4':''):null;
  if(guideJob){
    if(guideJob.host===host&&guideJob.url===url)return;
    const {timer,image}=guideJob;
    guideJob=null;
    clearTimeout(timer);
    if(image){
      image.onload=image.onerror=null;
      image.remove();
      image.removeAttribute('src');
    }
  }
  if(!url)return;
  // Skip forms crossed while paging with the keyboard or scrolling.
  const job=guideJob={host,url};
  job.timer=setTimeout(()=>{
    if(guideJob!==job||!host.isConnected)return;
    const image=job.image=new Image();
    image.alt='';
    image.decoding='async';
    image.onload=async()=>{
      try{await image.decode?.();}catch{return;}
      if(job===guideJob&&host.isConnected&&image.naturalWidth===128&&image.naturalHeight===128){
        host.replaceChildren(image);
      }
    };
    image.src=url;
  },100);
}

let fleetArt,abilitySprites,crystalSprites,companionSprites,natureSummonSprites;
let combatPixels,drawRend,drawDamageLabels,cancelFleetWork;

function currentGraphicsScreen(){
  if(isCodexState(state))return 'codex';
  if(menuScreens.has(state))return state;
  if(state==='settings'&&settingsReturn==='start')return 'settings';
  if(state==='cutscene'&&graphicsScreen!=='flight'&&graphicsScreen!=='worldloading')return 'story';
  return 'flight';
}

function syncScreenGraphics(){
  const host=state==='codex'||state==='training-menu'?$('guidePortrait'):null;
  const next=currentGraphicsScreen();
  if(host!==guidePortrait){
    portraitObserver?.disconnect();
    if(host&&!guidePortrait){
      document.addEventListener('visibilitychange',refreshGuidePortrait);
      reducedMotion.addEventListener?.('change',refreshGuidePortrait);
    }else if(!host){
      document.removeEventListener('visibilitychange',refreshGuidePortrait);
      reducedMotion.removeEventListener?.('change',refreshGuidePortrait);
    }
    guidePortrait=host;
    if(host&&portraitObserver){
      host.offscreen=true;
      portraitObserver.observe(host);
    }
    refreshGuidePortrait();
  }
  if(next===graphicsScreen)return;
  const previous=graphicsScreen;
  graphicsScreen=next;
  canvasDirty=true;
  portraitFrame=-1;
  // An entry request belongs to its destination. Late decodes must not
  // replace newer art, even if the player visits the same sector twice.
  if(previous!=='worldloading'||!['flight','coreselect','story'].includes(next)){
    scenery.release();
    coreMedia.releaseArt();
  }
  if(previous==='worldloading')loadingSector?.cancel();
  if(previous==='worldselect')paintChart=null;
  if(previous==='flight'){
    cancelFleetWork?.();
    fleetArt?.retainBosses?.([]);
    combatVisuals.reset();
    signatures.reset();
    cancelFleetWork=null;
    fleetArt=abilitySprites=crystalSprites=companionSprites=natureSummonSprites=null;
    combatPixels=drawRend=drawDamageLabels=null;
    enemyBodySpriteCache.clear();
    wellSprites.clear();
    pausedPageNodes=null;
  }
  combatVisuals.glows.clear();
  if(titleRings)titleRings.canvas.width=0;
  if(weather)weather.canvas.width=0;
  titleRings=weather=null;
  for(const sprite of renderSpriteCache.values())sprite.width=0;
  renderSpriteCache.clear();
  releaseSun();
}

function prepareFlightGraphics(){
  if(fleetArt)return;
  combatPixels=createCombatPixels(document);
  drawRend=createRendLabels(document);
  drawDamageLabels=createDamageLabels(document);
  // Enemy animation work is serialized. Cancel its one queued callback
  // when leaving the arena so it cannot retain the fleet or keep painting.
  fleetArt=buildFleetArt(worlds,paint=>{
    if(window.requestIdleCallback){
      const id=window.requestIdleCallback(paint,{timeout:250});
      cancelFleetWork=()=>window.cancelIdleCallback(id);
    }else{
      const id=setTimeout(paint,32);
      cancelFleetWork=()=>clearTimeout(id);
    }
  });
  abilitySprites=buildAbilitySprites(cores,coreMedia.casts,
    core?.id==='nova'?coreMedia.art?.get('nova')?.preview:null,
    core?.id==='ember'?coreMedia.art?.get('ember')?.flame:null);
  crystalSprites=core?.id==='remielle'?buildCrystalSprites():null;
  natureSummonSprites=core?.id==='nature'?buildNatureSummons():null;
  companionSprites=buildCompanionSprites();
  if(currentWorld>=0&&!survival)wellSprite(world());
}


// Render on the same low-resolution layer as the eight cores' combat art.
function drawAscendedField(g,f){
  const t=1-f.life/f.max;
  const time=reducedMotion.matches?0:combatVisuals.time;
  const stamp=(x,y,size,color)=>{
    g.fillStyle=color;
    g.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size);
  };
  const line=(x,y,u,v,color,width)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  };
  g.save();
  g.translate(Math.round(f.x),Math.round(f.y));
  switch(f.type){
    case 'afterburn':
    case 'eclipse':{
      const solar=f.type==='afterburn',r=solar?34+t*45:8+24*(1-t);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6+time*(solar?2:-3);
        stamp(r*Math.cos(a),r*Math.sin(a),i%2?3:5,i%2?f.color:'#fff7dc');
      }
      break;
    }
    case 'bladeSlash':
    case 'bloodHost':
      drawBloodHost(g,f,reducedMotion.matches);
      break;
    case 'thornTurret':
      for(let i=-1;i<=1;i++){
        line(0,6,i*9,-10+5*Math.abs(i),'#09574b',6);
        line(0,4,i*9,-10+5*Math.abs(i),'#78ef94',3);
      }
      stamp(0,0,5,'#fffa9f');
      break;
    case 'iceSpear':
      g.rotate(f.target?Math.atan2(f.target.y-f.y,f.target.x-f.x):0);
      line(-14,0,9,0,'#39a3ee',7);line(-10,0,14,0,'#b8ffff',4);
      line(-5,0,16,0,'white',2);
      break;
    case 'conductor':
      g.globalAlpha=(f.used?.28:.9)*Math.min(1,f.life*3);
      for(let i=0;i<4;i++){
        g.rotate(Math.PI/2);
        line(-6,8,0,17,'#e59621',4);line(0,17,6,8,'#fff294',3);
      }
      stamp(0,0,7,'#fffbc4');
      if(f.charges!=null)for(let i=0;i<2;i++){
        stamp(i*8-4,23,6,'#432c17');
        stamp(i*8-4,23,4,i<f.charges?'#fffbc4':'#956132');
      }
      break;
    case 'horizon':
    case 'movingSun':
    case 'emberGround':
    case 'forgeCharge':
    case 'implosion':
    case 'ascensionWave':{
      const wave=f.type==='ascensionWave',inward=f.type==='implosion'||f.type==='forgeCharge';
      const r=f.radius*(wave?1-(1-t)**3:inward?1-t:1);
      g.globalAlpha=wave?1-t:Math.min(.78,f.life*3);
      if(!wave&&!inward){
        g.fillStyle=f.type==='horizon'?'#00000059':'#ff5a1618';
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
      }
      for(let n=0;n<4;n++){
        const a=n*Math.PI/2+time*(inward?-3:.75);
        g.beginPath();g.arc(0,0,r,a,a+1.29);
        g.lineWidth=wave?3:2;g.strokeStyle=f.color;g.stroke();
        const d=r*(f.type==='horizon'?1-((time*.72+n/4)%1):1);
        stamp(Math.cos(a)*d,Math.sin(a)*d,4,'#fff7c6');
      }
      if(f.type==='horizon'){
        stamp(0,0,16,'#f0db82');stamp(0,0,13,'#030207');
        line(-16,5,17,-5,'#fff4b2',2);
      }
      if(f.type==='movingSun'){
        g.beginPath();g.arc(0,0,36,0,2*Math.PI);g.strokeStyle='#ffab40';g.lineWidth=6;g.stroke();
        for(let i=0;i<16;i++){
          g.rotate(Math.PI/8);
          line(36,0,48+6*Math.sin(i*5+time*5),3,'#ffca55',3);
        }
      }
      break;
    }
  }
  g.restore();
}

function drawEvolutionSignals(g){
  if(!player||!core)return;
  g.save();
  if(player.ascension>=20&&player.natureUltBuffTimer>0){
    g.lineWidth=3;
    g.strokeStyle='#52ef9c';
    g.globalAlpha=.7;
    for(const d of natureDrones){
      g.beginPath();g.moveTo(d.x,d.y);g.lineTo(player.x,player.y);g.stroke();
    }
    g.beginPath();g.arc(player.x,player.y,115,0,Math.PI*2);g.stroke();
  }
  g.globalAlpha=1;
  if(player.voidWeaponRefinementLevel===5){
    const angle=reducedMotion.matches?0:combatVisuals.time*1.4;
    for(let j=0;j<3;j++){
      const a=angle+j*2*Math.PI/3,x=player.x+Math.cos(a)*32,y=player.y+Math.sin(a)*32;
      g.fillStyle='#ffd371';g.fillRect(x-1,y-4,3,9);g.fillRect(x-4,y-1,9,3);
      g.fillStyle='white';g.fillRect(x-1,y-1,3,3);
    }
  }
  if(player.ascension>=5){
    drawEvolutionAccents(g,core,player,combatVisuals,reducedMotion.matches);
    const value=core.id==='vengeance'?player.debt:core.id==='flash'?player.charge:core.id==='nova'?(player.mass||0)*100/6:0;
    if(value){
      g.fillStyle='#010819';g.fillRect(player.x-20,player.y+35,40,6);
      const ready=core.id==='flash'&&value>=100;
      g.fillStyle=ready?'#fffce2':core.color;g.fillRect(player.x-19,player.y+36,38*value/100,4);
      if(ready)for(const side of [-1,1]){
        const x=player.x+side*23,y=player.y+38;
        g.fillStyle='#ffbf35';g.fillRect(x-3,y-1,6,2);g.fillRect(x-1,y-5,2,10);
        g.fillStyle='#dbfcff';g.fillRect(x-2,y-2,4,4);
      }
    }
    if(core.id==='ember'||core.id==='frost'){
      const draw=t=>{
        const n=t.heat||t.fracture||0;
        if(!n)return;
        g.fillStyle=core.color;
        for(let i=0;i<n;i++)g.fillRect(t.x+i*5-n*2.5,t.y+(t.r||10)+5,4,3);
      };
      for(const e of enemies)draw(e);
      if(blackHole)draw(blackHole);
    }
  }
  g.restore();
}

// Small silhouettes point along the local +x axis. Keep them inside the
// existing player layer and reuse the cast clock, even during hit stops.
const evolutionMotifs={
  ember:     ['#ffb342',[-6,-2,0,-1,-2,-4,6,0,-2,3,0,1]],
  frost:     ['#96faff',[-6,0,0,-3,6,0,0,3]],
  flash:     ['#ffeb67',[-7,2,1,-4,0,-1,7,-2,-1,4,0,1]],
  nature:    ['#90ff99',[-5,1,-2,-3,6,-3,2,2,-2,3]],
  elemental: ['#fc97ff',[-4,-4,5,0,-4,4,-2,0]],
  vengeance: ['#ff577c',[-6,0,3,-3,6,0,3,3]],
  remielle:  ['#fff6a6',[-7,0,-1,-1,0,-5,1,-1,7,0,1,1,0,5,-1,1]],
  corvus:    ['#bc95ff',[-7,3,0,-3,7,-3,2,0,3,1]],
  nova:      ['#ffda86',[-4,-6,1,-4,4,0,1,4,-4,6,1,0]]
};

function drawEvolutionAccents(g,c,p,v,reduced){
  const tier=Math.min(4,Math.floor(p.ascension/5));
  const motif=evolutionMotifs[c.id];
  if(!tier||!motif||reduced)return;
  const shot=(v.time-v.shotStart)/.19;
  const skill=v.skillCast?(v.time-v.skillCast.start)/.54:1;
  const ult=v.ultimateCast?(v.time-v.ultimateCast.start)/.88:1;
  if(!(shot<1||skill<1||ult<1))return;
  const [accent,points]=motif;
  g.save();
  g.translate(Math.round(p.x),Math.round(p.y));
  function pulse(u,count,radius,spread,heading,spin){
    if(!(u>=0&&u<1))return;
    const fade=(1-u)*(1-u),travel=1-fade;
    const alpha=(.49+.07*tier)*(1-u*u);
    for(let i=0;i<count;i++){
      const a=heading+(i-(count-1)/2)*spread+spin*travel;
      const r=22+(radius-22)*travel*(i%2?.88:1);
      g.save();
      g.rotate(a);
      g.translate(r,0);
      g.rotate(spin*.45);
      g.fillStyle=c.id==='elemental'?['#ff916b','#91efff','#ffe36a','#81ffad'][i%4]:accent;
      if(tier>=2){
        g.globalAlpha=alpha*.42;
        g.fillRect(-9-tier*2,-1,7+tier*2,2);
      }
      g.globalAlpha=alpha;
      g.beginPath();
      g.moveTo(points[0],points[1]);
      for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
      g.closePath();
      g.fill();
      if(tier>=3){
        g.fillStyle='#fffef0';
        g.fillRect(-1,-1,3,2);
      }
      if(tier===4){
        g.globalAlpha=alpha*.72;
        g.fillRect(-12,i%2?5:-7,3,3);
      }
      g.restore();
    }
  }
  pulse(shot,2,.9*(48+5*tier),.72,v.shotAngle,0);
  pulse(skill,3+tier,54+5*tier,2*Math.PI/(3+tier),0,.8);
  pulse(ult,6+2*tier,89+7*tier,Math.PI/(3+tier),Math.PI/2,-.62);
  g.restore();
}


let statusSampleTime=-Infinity;
function readCombatStatuses(now){
 const corvus=core.id==='corvus';
 return coreStatuses({core,player,enemies,blackHole,skillFx,natureDrones,elementalSummons,featherTraps,level,energy,now,
  companion:activeCompanion(),companionState:companionCombatState,
  drainRate:corvus?corvusLifestealRate():0,
  healing:corvus?corvusHealingMultiplier()*companionHealingMultiplier():1});
}

function renderStatusHud(){
 // Read the fleet at the displayed timer precision. Never sample while paused.
 const now=performance.now();
 if(now-statusSampleTime<100)return;
 statusSampleTime=now;
 paintStatusHud(hud.statusHud,readCombatStatuses(now));
}

// Scale the player's artwork in local space. The physical radius and all
// world-space ability ranges stay in gameplay units.
const CORE_ART_SCALE=1.25;

// Small cyan and gold chevrons beside the hull bar echo the E and Q keys.
// Use the combat clock so the short inward movement freezes on pause.
function drawReadyMark(x,y,side,since,color){
  if(since===null||state!=='playing')return;
  const age=combatVisuals.time-since;
  const shift=reducedMotion.matches||age<0?0:Math.max(0,1-age/.35);
  ctx.save();
  ctx.translate(Math.round(x+side*(4+shift*shift*6)),y);
  ctx.scale(side,1);
  ctx.beginPath();
  ctx.moveTo(3,-3);
  ctx.lineTo(0,0);
  ctx.lineTo(3,3);
  ctx.lineWidth=4;
  ctx.strokeStyle='#03111e';
  ctx.stroke();
  ctx.lineWidth=2;
  ctx.strokeStyle=color;
  ctx.stroke();
  ctx.restore();
}

function drawDashChargeDiamonds(visualRadius,barY){
  if(!player||!core||state!=='playing')return;
  const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
  const size=4.5,spacing=13,totalW=(cap-1)*spacing+size*2;
  let y=player.y+Math.max(player.r+16,visualRadius+9);
  if(y+size>H-4)y=barY-size-(core.id==='vengeance'?14:5);
  const startX=player.x-totalW/2+(cap>1?0:0);
  const pulse=reducedMotion.matches?0:.5+.5*Math.sin(performance.now()*.009);
  for(let i=0;i<cap;i++){
    const x=startX+size+i*spacing,ready=i<charges;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x,y-size);
    ctx.lineTo(x+size,y);
    ctx.lineTo(x,y+size);
    ctx.lineTo(x-size,y);
    ctx.closePath();
    ctx.lineWidth=1.15;
    ctx.strokeStyle=ready?'#d8f3ff':'#62728d';
    ctx.fillStyle=ready?'#9fe8ff':'rgba(8,15,29,.92)';
    ctx.shadowColor=ready?'#72dfff':'transparent';
    ctx.shadowBlur=ready?5+pulse*5:0;
    if(ready)ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}


// Reuse two native-resolution transparent layers. Weather only needs 24 fps,
// including on a high refresh rate display. Neither layer ticks the game.
function skyLayer(key,width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  return {key,canvas,g:canvas.getContext('2d'),frame:-1};
}
let titleRings,weather;
const scenery=createOrbitalScenery(()=>{canvasDirty=true;});
function sunTexture(){return loadSun(()=>{canvasDirty=true;});}
// When the well collapses, light reaches the belt through the old disk.
function drawFirstLight(x,y,r,t){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.125);
  const haze=ctx.createRadialGradient(0,0,0,0,0,r);
  haze.addColorStop(0,'#fffde8');
  haze.addColorStop(.07,'#ffe793');
  haze.addColorStop(.32,'#ffa75680');
  haze.addColorStop(1,'#ff896000');
  ctx.fillStyle=haze;
  ctx.fillRect(-r,-r,2*r,2*r);
  ctx.globalAlpha=.9;
  const flare=ctx.createLinearGradient(-r,0,r,0);
  flare.addColorStop(0,'#f9a24200');
  flare.addColorStop(.5,'#fffde6');
  flare.addColorStop(1,'#f9a24200');
  ctx.fillStyle=flare;
  for(let i=0;i<4;i++){
    ctx.save();
    ctx.rotate(i*Math.PI/4);
    ctx.scale(i===0 ? 1 : .23+.05*Math.sin(t*.8+i*4),1);
    ctx.beginPath();
    ctx.moveTo(-r,0);
    ctx.lineTo(0,-r*.015);
    ctx.lineTo(r,0);
    ctx.lineTo(0,r*.015);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#fffde7';
  ctx.beginPath();
  ctx.arc(0,0,r*.048,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

// Bake the halo, ice rings and opaque limb at the planet atlas's own
// resolution. The camera and weather move independently of this layer.
function paintPlanet(g,wc,cx,cy,size){
  const halo=g.createRadialGradient(cx,cy,size*.38,cx,cy,size*.76);
  halo.addColorStop(0,wc.accent+'77');
  halo.addColorStop(1,wc.accent+'00');
  g.fillStyle=halo;
  g.fillRect(cx-size,cy-size,size*2,size*2);
  drawGlobe(g,coreMedia.worlds,wc.id,cx,cy,size*60/128,wc.accent);
}

function drawCinematicWorldBackdrop(wc){
  const t=reducedMotion.matches?0:performance.now()*.001;
  if(wc.id===terminus.id){
    const map=state==='worldselect'||state==='worldloading';
    const dawn=state==='cutscene'
    ? narrative.sceneId===worldOutroScenes[terminus.id].id||narrative.sceneId===campaignConvergenceScene.id
    : !map&&room===terminus.rooms&&!blackHole;
    if(dawn){
      drawFirstLight(W*.77,H*.29,Math.min(W,H)*.42,t);
      return;
    }
    if(!map&&blackHole?.hollowSun&&state!=='cutscene')return;
    const depth=map||state==='cutscene' ? .17 : .1+.006*room;
    const x=W*.77,y=H*.29,r=Math.min(W,H)*depth;
    if(!map){
      // Occlude the distant stars while keeping the disk dimmer than attacks.
      ctx.save();
      ctx.globalAlpha=1;
      ctx.fillStyle='#03030a';
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    drawHollowSun(ctx,sunTexture(),x,y,r,t);
    return;
  }
  if(coreMedia.worlds&&wc.id>=0){
    const size=Math.floor(Math.min(W,H)*.51);
    const x=Math.floor(W*.758-size/2),y=Math.floor(H*.287-size/2);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    // The globe's dark backing is always opaque, even in a dim scene.
    // Bake the scene opacity into the other layers instead of fading the backing.
    const opacity=ctx.globalAlpha;
    const planet=getRenderSprite('planet-'+wc.id+'-'+opacity,416,416,g=>{
      g.globalAlpha=opacity;
      paintPlanet(g,wc,208,208,256);
    });
    const left=x-size*40/128,top=y-size*40/128,span=size*208/128;
    if(planet&&!spriteLost(planet)){
      ctx.globalAlpha=1;
      ctx.drawImage(planet,left,top,span,span);
      ctx.globalAlpha=opacity;
    }else paintPlanet(ctx,wc,x+size/2,y+size/2,size);
    if(!reducedMotion.matches){
      if(!weather){
        weather=skyLayer(wc.id,208,208);
        weather.g?.translate(40,40);
      }
      const frame=Math.floor(t*24);
      if(weather.g&&(weather.frame!==frame||weather.key!==wc.id)){
        weather.g.clearRect(-40,-40,208,208);
        drawPlanetWeather(weather.g,wc.id,frame/24);
        weather.frame=frame;
        weather.key=wc.id;
      }
      ctx.drawImage(weather.canvas,left,top,span,span);
    }
    ctx.restore();
    return;
  }
  const unit=Math.min(W,H);
  ctx.save();
  // World landmarks are intentionally oversized, low-contrast silhouettes.
  // The gameplay grid and combat actors are rendered above this scenery.
  const haze=ctx.createRadialGradient(W*.78,H*.3,2,W*.78,H*.3,Math.max(W,H)*.6);
  haze.addColorStop(0,(wc.accent||'#72f6ff')+'14');
  haze.addColorStop(1,'#02040d00');
  ctx.fillStyle=haze;
  ctx.fillRect(0,0,W,H);
  if(wc.id===0){
    // ASHEN REACH: a huge ball of living fire, with turbulent surface currents and licking flames.
    const x=W*.79,y=H*.23,r=unit*.17;
    const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*2.05);
    halo.addColorStop(0,'#ff672c24');
    halo.addColorStop(.48,'#e94b2520');
    halo.addColorStop(1,'#ff4b1800');
    ctx.fillStyle=halo;
    ctx.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.2);
    // Flames rise and curl around the silhouette, rather than forming solar rays.
    ctx.save();
    ctx.translate(x,y);
    for(let i=0;i<30;i++){
      const a=i*Math.PI*2/30,inner=r*(.91+.035*Math.sin(t*1.8+i)),length=r*(.16+.11*(.5+.5*Math.sin(t*1.45+i*2.17))),width=r*(i%3===0?.095:.06);
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha=.2+.08*(.5+.5*Math.sin(t*1.6+i));
      ctx.fillStyle=i%3===0?'#ffcf68':'#ff6333';
      ctx.beginPath();
      ctx.moveTo(inner,-width*.55);
      ctx.quadraticCurveTo(inner+length*.35,-width*.5,inner+length*.72,-width*.12);
      ctx.quadraticCurveTo(inner+length*1.1,0,inner+length*.72,width*.12);
      ctx.quadraticCurveTo(inner+length*.25,width*.5,inner,width*.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    const fireball=ctx.createRadialGradient(x-r*.32,y-r*.35,r*.025,x,y,r);
    fireball.addColorStop(0,'#ffe8a0');
    fireball.addColorStop(.2,'#ffb044');
    fireball.addColorStop(.48,'#ff702c');
    fireball.addColorStop(.73,'#d63825');
    fireball.addColorStop(.92,'#71202a');
    fireball.addColorStop(1,'#27101c');
    ctx.fillStyle=fireball;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    // Rolling plasma streams animate across the surface.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r*.985,0,Math.PI*2);
    ctx.clip();
    for(let i=0;i<24;i++){
      const yy=y-r+i*r*.085+Math.sin(t*1.25+i*.8)*r*.045;
      ctx.globalAlpha=.12+.09*(.5+.5*Math.sin(t*1.7+i));
      ctx.strokeStyle=i%3===0?'#ffd06a':'#9f2428';
      ctx.lineWidth=r*(i%4===0?.055:.025);
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t+i)*r*.15,x+r*.25,yy+Math.cos(t*.9+i)*r*.12,x+r,yy+Math.sin(t*1.1+i)*r*.07);
      ctx.stroke();
    }
    ctx.restore();
    // Sparks drift upward around the fireball.
    for(let i=0;i<24;i++){
      const px=x+Math.sin(i*2.4+t*(.35+i%4*.08))*r*(1.05+(i%3)*.12),py=((i*47-t*(10+i%5*4))%(H+30)+H+30)%(H+30)-15;
      ctx.globalAlpha=.1+.1*(.5+.5*Math.sin(t*2+i));
      ctx.fillStyle=i%3?'#ff9b53':'#ffe4a0';
      ctx.fillRect(px,py,1+(i%2),1+(i%2));
    }
  }else if(wc.id===1){
    // CRYO ARCHIVE: a ringed ice giant, mostly shadowed to preserve combat readability.
    const x=W*.79,y=H*.24,r=unit*.155;
    const planet=ctx.createRadialGradient(x-r*.45,y-r*.42,r*.02,x,y,r);
    planet.addColorStop(0,'#9ddde9');
    planet.addColorStop(.3,'#397a9c');
    planet.addColorStop(.72,'#16334d');
    planet.addColorStop(1,'#07101f');
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.24+t*.035);
    ctx.globalAlpha=.3;
    ctx.strokeStyle='#a9f4ff';
    ctx.lineWidth=unit*.035;
    ctx.beginPath();
    ctx.ellipse(0,0,r*1.65,r*.42,0,0,Math.PI*2);
    ctx.stroke();
    ctx.globalAlpha=.18;
    ctx.strokeStyle='#d6fcff';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.ellipse(0,0,r*1.78,r*.47,0,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha=1;
    ctx.fillStyle=planet;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.clip();
    ctx.globalAlpha=.2;
    ctx.strokeStyle='#b4f8ff';
    ctx.lineWidth=2;
    for(let i=0;i<9;i++){
      const yy=y-r+i*r*.23+Math.sin(t*.7+i*.65)*3;
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.3,yy+8+Math.sin(t+i)*2,x+r*.3,yy-7,x+r,yy+4);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha=.22;
    ctx.strokeStyle='#a8eaff';
    ctx.lineWidth=1;
    for(let i=0;i<8;i++){
      const px=(i*127+t*3)%(W+20)-10,py=(i*79+Math.sin(t+i)*18)%H;
      ctx.beginPath();
      ctx.moveTo(px,py-5-i%3*2);
      ctx.lineTo(px+3,py);
      ctx.lineTo(px,py+5+i%3*2);
      ctx.lineTo(px-3,py);
      ctx.closePath();
      ctx.stroke();
    }
  }else if(wc.id===2){
    // VERDANT RUIN: a planet wrapped in living vines, with animated tendrils and glowing nodes.
    const x=W*.8,y=H*.24,r=unit*.17;
    const planet=ctx.createRadialGradient(x-r*.38,y-r*.4,r*.035,x,y,r);
    planet.addColorStop(0,'#356d50');
    planet.addColorStop(.4,'#183b2d');
    planet.addColorStop(.76,'#0b211c');
    planet.addColorStop(1,'#030b0d');
    ctx.fillStyle=planet;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    // Broad looping vines cross the planet's face and slowly crawl over its surface.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r*.99,0,Math.PI*2);
    ctx.clip();
    for(let i=0;i<11;i++){
      const yy=y-r+i*r*.19+Math.sin(t*.65+i*.9)*r*.055;
      ctx.globalAlpha=.16+.06*(.5+.5*Math.sin(t+i));
      ctx.strokeStyle=i%3===0?'#a0d878':'#3f8b55';
      ctx.lineWidth=i%3===0?3.5:2.3;
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t*.7+i)*r*.2,x-r*.1,yy-Math.cos(t*.6+i)*r*.2,x+r*.15,yy+Math.sin(t*.8+i)*r*.13);
      ctx.bezierCurveTo(x+r*.45,yy+Math.cos(t*.65+i)*r*.2,x+r*.6,yy-Math.sin(t*.7+i)*r*.16,x+r,yy+Math.cos(t+i)*r*.1);
      ctx.stroke();
      if(i%2===0){
        const nx=x+Math.sin(t*.45+i)*r*.35,ny=yy+Math.cos(t*.5+i)*r*.12;
        ctx.globalAlpha=.22+.1*(.5+.5*Math.sin(t*2+i));
        ctx.fillStyle='#a8f58a';
        ctx.beginPath();
        ctx.arc(nx,ny,2.5+Math.sin(t*2+i)*.7,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
    // Tendrils grow in from the edges, swaying slowly; leaf pairs move with each vine.
    ctx.lineCap='round';
    for(let i=0;i<8;i++){
      const left=i%2===0, bx=left?W*.015:W*.985, by=H*(.22+(i%4)*.2), dir=left?1:-1;
      const sway=Math.sin(t*.65+i*1.3)*W*.018, reach=W*(.045+(i%3)*.012);
      ctx.globalAlpha=.19;
      ctx.strokeStyle='#3e8551';
      ctx.lineWidth=2.5+(i%2);
      ctx.beginPath();
      ctx.moveTo(bx,by+H*.16);
      ctx.bezierCurveTo(bx+dir*reach*.3+sway,by+H*.04,bx+dir*reach*.15-sway,by-H*.05,bx+dir*reach+sway,by-H*.14);
      ctx.stroke();
      for(let j=0;j<3;j++){
        const q=(j+1)/4,lx=bx+dir*reach*q+sway*q,ly=by+H*.16-H*.3*q+Math.sin(t*.65+i*1.3)*8*q;
        ctx.save();
        ctx.translate(lx,ly);
        ctx.rotate(dir*(.35+Math.sin(t*.8+i+j)*.16));
        ctx.beginPath();
        ctx.ellipse(dir*5,-2,3.2,8,0,0,Math.PI*2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Spores pulse and drift around the living planet.
    for(let i=0;i<20;i++){
      const px=(i*97+t*(2+i%3)*2)%(W+16)-8,py=(i*59+Math.sin(t*.6+i)*12+H)%H;
      ctx.globalAlpha=.1+.12*(.5+.5*Math.sin(t*1.8+i));
      ctx.fillStyle='#9affbc';
      ctx.beginPath();
      ctx.arc(px,py,1+i%2,0,Math.PI*2);
      ctx.fill();
    }
  }else if(wc.id===3){
    // EVENT HORIZON: a huge distant black hole with a broken, slowly rotating accretion ring.
    const x=W*.78,y=H*.27,r=unit*.17;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.32+t*.032);
    for(let i=0;i<5;i++){
      ctx.globalAlpha=.1+i*.025;
      ctx.strokeStyle=i%2?'#e68dff':'#8d77ff';
      ctx.lineWidth=2+i*.4;
      ctx.beginPath();
      ctx.ellipse(0,0,r*(1+i*.13),r*(.3+i*.035),0,i*.28,Math.PI*1.7+i*.22);
      ctx.stroke();
    }
    ctx.restore();
    const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*1.5);
    halo.addColorStop(0,'#090617');
    halo.addColorStop(.52,'#4b267a28');
    halo.addColorStop(1,'#4b267a00');
    ctx.fillStyle=halo;
    ctx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3);
    const hole=ctx.createRadialGradient(x-r*.15,y-r*.18,1,x,y,r*.78);
    hole.addColorStop(0,'#000');
    hole.addColorStop(.72,'#03030a');
    hole.addColorStop(.9,'#100b25');
    hole.addColorStop(1,'#080712');
    ctx.fillStyle=hole;
    ctx.beginPath();
    ctx.arc(x,y,r*.78,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle='#d6b0ff';
    ctx.globalAlpha=.18;
    ctx.lineWidth=1;
    for(let i=0;i<13;i++){
      const a=i*2.399+t*.045,rr=r*(.9+(i%4)*.18),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.lineTo(px+Math.cos(a+.4)*(8+i%3*5),py+Math.sin(a+.4)*(8+i%3*5));
      ctx.stroke();
    }
  }
  ctx.restore();
}


let hoveredWorldPreview=null,paintChart;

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
  g.beginPath();
  g.arc(0,0,183,0,Math.PI*2);
  g.fill();
  g.shadowColor='#9e74ff';
  g.shadowBlur=12;
  arc(0,0,184,184,0,Math.PI*2,3,1);
  g.shadowBlur=0;
  for(let i=0;i<30;i++)arc(0,0,187+i*2,187+i,0,Math.PI*2,1,.2/(1+.18*i));
  bands(0,Math.PI);
  g.globalAlpha=1;
}

function drawMenuCinematicBackground(still=false){
  const portrait=innerWidth<=1100&&innerHeight>=innerWidth;
  if(coreMedia.horizon||still){
    ctx.fillStyle='#040522';
    ctx.fillRect(0,0,W,H);
    if(!coreMedia.horizon)return;
    const w=portrait?Math.max(W,Math.min(H*.85,W*1.74)):Math.max(W,H*1.6);
    const h=Math.round(w*9/16);
    const x=Math.round(portrait?Math.max(W-w,W*.5-w*.72):(W-w)*.67);
    const y=portrait?0:Math.floor((H-h)*.45);
    ctx.drawImage(coreMedia.horizon,x,y,Math.round(w),h);
    if(still)return;
    if(!reducedMotion.matches){
      if(!titleRings)titleRings=skyLayer('horizon',640,360);
      const frame=Math.floor(performance.now()*.03);
      if(titleRings.g&&titleRings.frame!==frame){
        titleRings.g.clearRect(0,0,640,360);
        drawHorizonRings(titleRings.g,frame/30);
        titleRings.frame=frame;
      }
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(titleRings.canvas,x,y,Math.round(w),h);
      ctx.restore();
    }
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
  const t=reducedMotion.matches?0:performance.now()*.001;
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
  ctx.translate(x,y);
  ctx.rotate(-.29);
  for(let i=0;i<cores.length;i++){
    const angle=t*(.045+i*.002)+i*2.4,r=size*(.295+(i%3)*.051);
    const ox=Math.cos(angle)*r,oy=Math.sin(angle)*r*.72;
    const color=cores[i].color;
    ctx.globalAlpha=.35;
    ctx.strokeStyle=color;
    ctx.beginPath();
    ctx.ellipse(0,0,r,r*.72,0,angle-.23,angle);
    ctx.stroke();
    ctx.globalAlpha=.9;
    ctx.fillStyle=color;
    ctx.shadowColor=color;
    ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.arc(ox,oy,Math.max(2,size*.0045),0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
  }
  ctx.restore();
}

function drawFlightSky(wc,x,y,time){
  if(!reducedMotion.matches)drawAtmosphere(ctx,W,H,wc.id,x,y,time);
  drawSectorSky(ctx,W,H,wc,stars,x,y,time);
}


function drawAbilityLayer(ctx){
  if(player&&core&&(state==='playing'||state==='collapse')){
    drawAbilities(ctx,abilitySprites,core.id,player,combatVisuals,ultimateCinematic,skillFx,W,H,featherTraps);
    if(core.id==='remielle'&&ultimateCinematic)drawFinaleCharge(ctx,crystalSprites,player,ultimateCinematic,combatVisuals,W,H);
  }
  if(featherTraps.length)drawLightCrystals(ctx,crystalSprites,featherTraps,blackHole,combatVisuals,W,H);
  // Skip the direct-to-arena fallback and the full-screen cinematic dimmer.
  if(ctx.canvas!==c&&player&&core&&!ultimateCinematic)finishCast(ctx,core.id,player,combatVisuals);
}

function draw(){
  const overPortal=state==='portal'&&!!hoveredPortal;
  const cursor=state==='station'?(station.hover?'pointer':'crosshair'):arenaCursor(state,overPortal,saveData.attackMode==='lmb');
  if(c.style.cursor!==cursor)c.style.cursor=cursor;
  // A menu change must not load sector scenery or draw a previous run.
  if(isCodexState(state))return;
  if(state==='training-menu'||state==='credits'||state==='voidShop'||state==='voidWeaponDelivery'||
    state==='weapon-inventory'||state==='companion-inventory'||(state==='settings'&&settingsReturn==='start')){
    drawMenuCinematicBackground(true);
    return;
  }
  if(state==='worldselect')ctx.clearRect(0,0,W,H);
  if(state==='start'||state==='patchNotes'||state==='survivalMenu'||(state==='worldselect'&&hoveredWorldPreview===null)){drawMenuCinematicBackground();return;}
  if(state==='worldloading'){
    const w=world();
    ctx.fillStyle='#050711';
    ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.globalAlpha=.14;
    ctx.fillStyle=w.secondary;
    ctx.fillRect(0,0,W,H);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha=.22;
    drawCinematicWorldBackdrop(w);
    ctx.restore();
    for(const s of stars){
      ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));
      ctx.fillStyle=s.s===1?'#a9c4ee':w.accent;
      ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)
    }
    ctx.globalAlpha=1;
    return;
  }
  if(state==='worldselect'){
    paintChart(hoveredWorldPreview,sunTexture(),performance.now()*.001,reducedMotion.matches,uiScale);
    return;
  }
  if(graphicsScreen==='flight')prepareFlightGraphics();
  if(station&&(state==='station'||portalTransition?.route?.exit||state==='paused'&&pausedFrom==='station')){
    renderStation();
    return;
  }
  const briefing=state==='cutscene';
  const wc=briefing?(worlds[narrative.worldIndex]||world()):world();
  const viewX=briefing?0:camera.x,viewY=briefing?0:camera.y;
  const skyTime=reducedMotion.matches?0:briefing?performance.now()*.001:combatVisuals.time;
  // Every loaded sky has an opaque, overscanned first layer. Only clear
  // the arena ourselves while the atlas is loading or unavailable.
  if(!scenery.draw(ctx,W,H,survival&&graphicsScreen==='flight'?'survival':wc.id,viewX,viewY,skyTime,reducedMotion.matches)){
    ctx.fillStyle='#050916';
    ctx.fillRect(0,0,W,H);
  }
  drawFlightSky(wc,viewX,viewY,skyTime);
  ctx.save();
  ctx.globalAlpha=wc===terminus ? (briefing ? .68 : .46) : wc.id>=0&&!survival ? (briefing ? .72 : .46) : .34;
  if(!reducedMotion.matches)ctx.translate(-Math.sin(viewX*.00065)*W*.037,-Math.sin(viewY*.00065)*H*.037);
  drawCinematicWorldBackdrop(wc);
  ctx.restore();
  // A transmission shows only its world backdrop, including replays outside a run.
  if(state==='cutscene'||state==='coreselect')return;
  // Keep the cast behind enemies, projectiles and the player's hitbox.
  if(player&&core&&(state==='playing'||state==='collapse')){
    if(drill)drawTraining();
    if(survival||roomObjective.hazard)drawSurvivalEvent(ctx,survival?survival.event:roomObjective.hazard,player,W,H,combatVisuals);
    const extent=abilityExtent(core.id,player,combatVisuals,ultimateCinematic,skillFx);
    if(extent)combatPixels.include(player.x,player.y,extent);
  }
  if(featherTraps.length)combatPixels.include(0,0,Infinity);
  combatPixels.draw(ctx,W,H,drawAbilityLayer);
  drawObjectives(wc);
  if(blackHole?.isFinalBoss&&blackHole.salvo&&blackHole.hp>0&&!blackHole.inactive){
    drawBossWarning(ctx,blackHole,combatVisuals);
    drawSalvoCharge(ctx,blackHole,combatVisuals);
  }
  fleetArt.retainBosses(enemies);
  const deluded=drawEnemyFleet();
  drawProjectiles();
  drawCombatEffects();
  // Keep the order timer visible above rifts and hits, even on a paused frame.
  if(deluded)drawDelusionTags(ctx,deluded,enemies,W);
  drawRouteGates();
  const visualRadius=drawPilot();
  drawForeground(visualRadius);
  drawFieldDelivery();
}


function drawObjectives(wc){
  if(blackHole&&!blackHole.inactive&&(blackHole.hollowSun||blackHole.x>-320&&blackHole.x<W+320&&blackHole.y>-320&&blackHole.y<H+320)){
    let b=blackHole;
    ctx.save();
    const gravPulse=.5+.5*Math.sin(performance.now()*.004);
    ctx.strokeStyle=wc===terminus?wc.accent:b.isFinalBoss?'#ff5da8':b.elite?'#ff72bd':'#a77aff';
    ctx.globalAlpha=b.hollowSun ? .7 : .12+gravPulse*.12;
    ctx.lineWidth=1.5;
    ctx.setLineDash([5,7]);
    ctx.beginPath();
    ctx.arc(b.x,b.y,(b.dangerRadius||(b.elite?190:172))+(b.hollowSun?0:gravPulse*5),0,Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=1;
    ctx.translate(b.x,b.y);
    const well=!b.isFinalBoss&&wc!==terminus&&wellSprite(wc);
    const boss=b.isFinalBoss&&wc.id>=0&&coreMedia.bosses?.[4+wc.id];
    if(wc===terminus){
      drawHollowSun(ctx,sunTexture(),0,0,b.r,reducedMotion.matches?0:combatVisuals.time,b.bossPhase);
      if(b.hollowSun&&b.hp>0)drawJets(ctx,b.jet,reducedMotion.matches);
    }else if(boss){
      const size=Math.round(b.r*3.1);
      drawFrame(ctx,boss,frameNumber(combatVisuals.time,9,reducedMotion.matches),-size/2,-size/2,size);
      // The tips of the wings extend past the damage zone.
      ctx.strokeStyle='#ff91b9';
      ctx.lineWidth=1.5;
      ctx.setLineDash([4,4]);
      ctx.beginPath();
      ctx.arc(0,0,b.r,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
    }else if(well&&!b.isFinalBoss){
      const size=(b.r+1)*64/14;
      drawFrame(ctx,well,frameNumber(combatVisuals.time,10,reducedMotion.matches),-size/2,-size/2,size);
    }else{
      ctx.rotate(b.spin*.3);
      for(let i=0;i<3;i++){
        ctx.strokeStyle=i===0?wc.accent:i===1?wc.secondary:'#40266f';
        ctx.lineWidth=2+i;
        ctx.beginPath();
        ctx.ellipse(0,0,b.r+10+i*8,b.r*.55+4+i*3,.35,0,Math.PI*2);
        ctx.stroke()
      }
      if(b.isFinalBoss){
        const rr=b.r,phase=b.bossPhase||1,p=.5+.5*Math.sin(performance.now()*.004);
        ctx.shadowBlur=22;
        ctx.shadowColor=wc.accent;
        ctx.fillStyle=wc.secondary;
        ctx.strokeStyle=wc.accent;
        ctx.lineWidth=3;
        if(currentWorld===0){ // ASHEN TYRANT: vast draconic wings and horns surrounding the singularity
          ctx.beginPath();
          ctx.moveTo(-rr*.45,-rr*.15);
          ctx.lineTo(-rr*1.95,-rr*1.3*(1+p*.08));
          ctx.lineTo(-rr*1.55,-rr*.28);
          ctx.lineTo(-rr*1.85,rr*.65);
          ctx.lineTo(-rr*.72,rr*.42);
          ctx.lineTo(-rr*.35,rr*.72);
          ctx.lineTo(0,rr*.48);
          ctx.lineTo(rr*.35,rr*.72);
          ctx.lineTo(rr*.72,rr*.42);
          ctx.lineTo(rr*1.85,rr*.65);
          ctx.lineTo(rr*1.55,-rr*.28);
          ctx.lineTo(rr*1.95,-rr*1.3*(1+p*.08));
          ctx.lineTo(rr*.45,-rr*.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle='#ff5a36';
          ctx.beginPath();
          ctx.moveTo(-rr*.42,-rr*.35);
          ctx.lineTo(-rr*.62,-rr*1.18);
          ctx.lineTo(-rr*.12,-rr*.75);
          ctx.lineTo(0,-rr*1.42);
          ctx.lineTo(rr*.12,-rr*.75);
          ctx.lineTo(rr*.62,-rr*1.18);
          ctx.lineTo(rr*.42,-rr*.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle='#ffe18b';
          ctx.lineWidth=rr*.09;
          ctx.beginPath();
          ctx.moveTo(-rr*.55,rr*.45);
          ctx.lineTo(-rr*.9,rr*1.05);
          ctx.lineTo(-rr*.3,rr*.78);
          ctx.moveTo(rr*.55,rr*.45);
          ctx.lineTo(rr*.9,rr*1.05);
          ctx.lineTo(rr*.3,rr*.78);
          ctx.stroke();
        }else if(currentWorld===1){ // GLACIAL LEVIATHAN: crystal fins and a crown of ice blades
          ctx.beginPath();
          ctx.moveTo(-rr*.35,-rr*.2);
          ctx.lineTo(-rr*1.7,-rr*1.25);
          ctx.lineTo(-rr*1.35,-rr*.25);
          ctx.lineTo(-rr*1.8,rr*.25);
          ctx.lineTo(-rr*.6,rr*.55);
          ctx.lineTo(-rr*.28,rr*.9);
          ctx.lineTo(0,rr*.55);
          ctx.lineTo(rr*.28,rr*.9);
          ctx.lineTo(rr*.6,rr*.55);
          ctx.lineTo(rr*1.8,rr*.25);
          ctx.lineTo(rr*1.35,-rr*.25);
          ctx.lineTo(rr*1.7,-rr*1.25);
          ctx.lineTo(rr*.35,-rr*.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle='#eaffff';
          for(let k=-2;k<=2;k++){
            ctx.beginPath();
            ctx.moveTo(k*rr*.25,-rr*.55);
            ctx.lineTo(k*rr*.25-rr*.14,-rr*1.25-Math.abs(k)*rr*.05);
            ctx.lineTo(k*rr*.25+rr*.14,-rr*.55);
            ctx.closePath();
            ctx.fill();
          }
        }else if(currentWorld===2){ // WORLDROOT COLOSSUS: branching antlers, vines and leaf-blades
          ctx.beginPath();
          ctx.moveTo(-rr*.4,-rr*.25);
          ctx.lineTo(-rr*1.75,-rr*1.1);
          ctx.lineTo(-rr*1.35,-rr*.25);
          ctx.lineTo(-rr*1.55,rr*.55);
          ctx.lineTo(-rr*.62,rr*.35);
          ctx.lineTo(-rr*.3,rr*.85);
          ctx.lineTo(0,rr*.5);
          ctx.lineTo(rr*.3,rr*.85);
          ctx.lineTo(rr*.62,rr*.35);
          ctx.lineTo(rr*1.55,rr*.55);
          ctx.lineTo(rr*1.35,-rr*.25);
          ctx.lineTo(rr*1.75,-rr*1.1);
          ctx.lineTo(rr*.4,-rr*.25);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle='#baff9f';
          ctx.lineWidth=rr*.055;
          ctx.beginPath();
          ctx.moveTo(-rr*.38,-rr*.2);
          ctx.lineTo(-rr*.8,-rr*1.25);
          ctx.lineTo(-rr*.78,-rr*.82);
          ctx.moveTo(-rr*.8,-rr*1.25);
          ctx.lineTo(-rr*1.12,-rr*1.1);
          ctx.moveTo(rr*.38,-rr*.2);
          ctx.lineTo(rr*.8,-rr*1.25);
          ctx.lineTo(rr*.78,-rr*.82);
          ctx.moveTo(rr*.8,-rr*1.25);
          ctx.lineTo(rr*1.12,-rr*1.1);
          ctx.stroke();
        }else{ // EVENT EATER: fractured wings, orbiting shards and void tendrils
          for(let k=0;k<4;k++){
            const a=k*Math.PI/2+performance.now()*.00025;
            ctx.save();
            ctx.rotate(a);
            ctx.beginPath();
            ctx.moveTo(-rr*.3,-rr*.2);
            ctx.lineTo(-rr*.9,-rr*1.55);
            ctx.lineTo(-rr*.48,-rr*1.25);
            ctx.lineTo(0,-rr*1.75);
            ctx.lineTo(rr*.22,-rr*.6);
            ctx.lineTo(rr*.55,-rr*.2);
            ctx.lineTo(rr*.3,rr*.42);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.shadowBlur=0;
      }
      ctx.rotate(-b.spin*.7);
      ctx.fillStyle=b.isFinalBoss?'#180515':'#020208';
      ctx.beginPath();
      ctx.arc(0,0,b.r,0,Math.PI*2);
      ctx.fill();
      if(b.isFinalBoss){
        ctx.strokeStyle='#ff5da8';
        ctx.lineWidth=4;
        ctx.beginPath();
        ctx.arc(0,0,b.r*.68,0,Math.PI*2);
        ctx.stroke();
        ctx.fillStyle='#ffb6df';
        ctx.beginPath();
        ctx.arc(0,0,b.r*.22,0,Math.PI*2);
        ctx.fill();
      }
      ctx.strokeStyle=wc.accent;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,b.r+2,0,Math.PI*2);
      ctx.stroke();
    }
    if((b.shieldHp||0)>0){
      const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(b.shieldPulse||0));
      ctx.globalAlpha=.72+shieldPulse*.25;
      ctx.strokeStyle=b.isFinalBoss?'#ff79c6':'#a8f6ff';
      ctx.fillStyle=b.isFinalBoss?'rgba(255,121,198,.08)':'rgba(168,246,255,.08)';
      ctx.lineWidth=3;
      ctx.shadowColor=ctx.strokeStyle;
      ctx.shadowBlur=18+shieldPulse*12;
      ctx.beginPath();
      ctx.arc(0,0,b.r+12+shieldPulse*3,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([4,5]);
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.arc(0,0,b.r+19+shieldPulse*3,performance.now()*.001,performance.now()*.001+Math.PI*1.65);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha=1;
      ctx.shadowBlur=8;
      ctx.strokeStyle='rgba(255,255,255,.18)';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,b.r+27,-Math.PI/2,Math.PI*1.5);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.shadowColor='#ffffff';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(0,0,b.r+27,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,b.shieldHp/Math.max(1,b.shieldMax||1))));
      ctx.stroke();
    }
    ctx.restore();
    drawElementalEffectIcons(b);
    let bw=b.isFinalBoss?150:b.elite?110:90;
    ctx.fillStyle='#25213c';
    ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw,5);
    ctx.fillStyle=wc.accent;
    ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw*Math.max(0,b.hp/b.maxHp),5);
    drawRend(ctx,b,true);
    if(b.ravenBrandTime>0)drawRavenBrand(ctx,b,true);
    if(b.isFinalBoss&&!b.hollowSun&&(b.bossPhase||1)===2){
      const breakW=bw,breakY=b.y-b.r-19,breakRatio=Math.max(0,Math.min(1,(b.breakHp??b.breakMaxHp)/Math.max(1,b.breakMaxHp)));
      ctx.fillStyle='#262b39';
      ctx.fillRect(b.x-breakW/2,breakY,breakW,5);
      ctx.fillStyle='#ffffff';
      ctx.fillRect(b.x-breakW/2,breakY,breakW*breakRatio,5);
      if((b.breakStun||0)>0){
        ctx.save();
        ctx.strokeStyle='#ffffff';
        ctx.shadowColor='#ffffff';
        ctx.shadowBlur=18;
        ctx.lineWidth=2;
        ctx.beginPath();
        ctx.arc(b.x,b.y,b.r+26+Math.sin(performance.now()*.02)*3,0,Math.PI*2);
        ctx.stroke();
        ctx.fillStyle='#ffffff';
        ctx.font='bold 10px monospace';
        ctx.textAlign='center';
        ctx.fillText('GUARD BROKEN · '+b.breakStun.toFixed(1)+'s',b.x,b.y-b.r-47);
        ctx.restore();
      }
    }
    ctx.fillStyle=wc===terminus?'#fff3ac':'#b9a8d9';
    ctx.font='11px Relay,monospace';
    ctx.textAlign='center';
    ctx.fillText(b.isFinalBoss?'FINAL BOSS · '+world().boss:b.elite?'ELITE SINGULARITY':'SINGULARITY',b.x,b.y-b.r-34);
    ctx.fillStyle=wc===terminus?'#e2d17c':b.elite?'#ff9acb':'#c7adff';
    ctx.font='10px Relay,monospace';
    ctx.fillText(b.hollowSun?'PHASE '+b.bossPhase+' · '+(b.jet?'TWIN JETS':'GRAVITY WELL'):b.isFinalBoss?'DEFEAT THE FINAL BOSS':'STAY OUTSIDE THE RING',b.x,b.y-b.r-48)
  }
  if(state==='playing'&&['defense','escort'].includes(roomType)&&defenseShip){
    const sh=defenseShip;
    ctx.save();
    ctx.translate(sh.x,sh.y);
    ctx.shadowColor='#72f6ff';
    ctx.shadowBlur=14;
    ctx.fillStyle='#162d45';
    ctx.strokeStyle='#8cecff';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(0,-22);
    ctx.lineTo(27,0);
    ctx.lineTo(14,18);
    ctx.lineTo(-14,18);
    ctx.lineTo(-27,0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#d9fbff';
    ctx.fillRect(-7,-5,14,12);
    ctx.restore();
    ctx.fillStyle='#22283d';
    ctx.fillRect(sh.x-32,sh.y-36,64,5);
    ctx.fillStyle=sh.hp/sh.maxHp>.5?'#72f6ff':'#ff709d';
    ctx.fillRect(sh.x-32,sh.y-36,64*Math.max(0,sh.hp/sh.maxHp),5);
    ctx.fillStyle='#d8f8ff';
    ctx.font='bold 10px monospace';
    ctx.textAlign='center';
    ctx.fillText(roomType==='escort'?'EVACUATION SHIP':'DEFENSE SHIP',sh.x,sh.y-43);
    if(roomType==='escort'&&escortRoute){
      const next=escortRoute.points[escortRoute.index];
      if(next){
        ctx.save();
        ctx.strokeStyle='#83ffc5';
        ctx.setLineDash([5,7]);
        ctx.beginPath();
        ctx.moveTo(sh.x,sh.y);
        ctx.lineTo(next.x,next.y);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle='#83ffc5';
        ctx.textAlign='center';
        ctx.font='bold 10px monospace';
        ctx.fillText(`WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length}`,W/2,40);
      }
    }
  }
  if(state==='playing'&&roomType==='multiObjective'){
    for(const node of objectiveNodes){
      ctx.save();
      ctx.translate(node.x,node.y);
      ctx.strokeStyle=node.captured?'#83ffc5':node.color;
      ctx.fillStyle=node.captured?'#83ffc533':node.color+'22';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,node.r+5,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,0,node.r, -Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,node.progress/roomObjective.duration));
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=4;
      ctx.stroke();
      ctx.fillStyle=node.captured?'#83ffc5':'#e9f3ff';
      ctx.font='bold 13px monospace';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(node.captured?'✓':node.label,0,0);
      ctx.restore();
    }
  }
  if(state==='playing'&&roomType==='lockdown'&&keyMaze){
    ctx.save();
    ctx.fillStyle='rgba(7,12,30,.96)';
    ctx.strokeStyle='#6578a8';
    ctx.lineWidth=1.5;
    ctx.shadowColor='#7d91cb';
    ctx.shadowBlur=7;
    for(const wall of keyMaze.walls){
      ctx.fillRect(wall.x,wall.y,wall.w,wall.h);
      ctx.strokeRect(wall.x+.75,wall.y+.75,wall.w-1.5,wall.h-1.5);
      ctx.strokeStyle='rgba(172,194,255,.22)';
      ctx.beginPath();
      ctx.moveTo(wall.x+4,wall.y+4);
      ctx.lineTo(wall.x+wall.w-4,wall.y+wall.h-4);
      ctx.moveTo(wall.x+wall.w-4,wall.y+4);
      ctx.lineTo(wall.x+4,wall.y+wall.h-4);
      ctx.stroke();
      ctx.strokeStyle='#6578a8';
    }
    ctx.restore();
    ctx.fillStyle='#ffe38a';
    ctx.textAlign='center';
    ctx.font='bold 10px monospace';
    ctx.fillText('KEY HUNT · FIND 3 KEYS',W/2,24);
    for(const key of keyNodes){
      if(key.collected)continue;
      const pulse=.5+.5*Math.sin(performance.now()*.006+key.index);
      ctx.save();
      ctx.translate(key.x,key.y);
      ctx.rotate(performance.now()*.001*(key.index%2?1:-1));
      ctx.shadowColor='#ffe38a';
      ctx.shadowBlur=9+pulse*7;
      ctx.fillStyle='#ffe38a';
      ctx.strokeStyle='#fff2bd';
      ctx.beginPath();
      ctx.moveTo(0,-key.r);
      ctx.lineTo(key.r*.65,0);
      ctx.lineTo(0,key.r);
      ctx.lineTo(-key.r*.65,0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  if(state==='playing'&&roomType==='challenge'&&challengeModifier){
    ctx.fillStyle='#ff9b79';
    ctx.textAlign='center';
    ctx.font='bold 11px monospace';
    ctx.fillText(`ELITE CONTRACT · ${challengeModifier.name} · +${challengeModifier.bonusShards} VOID SHARDS`,W/2,H-40);
  }
  if(state==='playing'&&roomType==='cargo'&&cargoRoute){
    const drawDock=(pt,label,color)=>{
      const pulse=.5+.5*Math.sin(performance.now()*.006+(label.startsWith('B')?Math.PI:0));
      ctx.save();
      ctx.translate(pt.x,pt.y);
      ctx.globalAlpha=.68+.32*pulse;
      ctx.shadowColor=color;
      ctx.shadowBlur=8+14*pulse;
      ctx.scale(1+.09*pulse,1+.09*pulse);
      ctx.strokeStyle=color;
      ctx.fillStyle=color+'22';
      ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.moveTo(-18,-10);
      ctx.lineTo(18,-10);
      ctx.lineTo(13,12);
      ctx.lineTo(-13,12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle=color;
      ctx.fillRect(-7,-6,14,12);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha=.72+.28*pulse;
      ctx.shadowColor=color;
      ctx.shadowBlur=6+10*pulse;
      ctx.fillStyle=color;
      ctx.font='bold 12px monospace';
      ctx.textAlign='center';
      ctx.fillText(label,pt.x,pt.y-23);
      ctx.restore()
    };
    drawDock(cargoRoute.from,`${cargoRoute.fromLabel} · ${cargoRoute.picked?'LOADED':'PICKUP'}`,cargoRoute.picked?'#83ffc5':'#ffe38a');
    drawDock(cargoRoute.to,`${cargoRoute.toLabel} · DELIVERY`,cargoRoute.picked?'#72f6ff':'#71819e');
    ctx.fillStyle='#d9f9ff';
    ctx.font='bold 10px monospace';
    ctx.textAlign='center';
    if(cargoRoute.picked){
      ctx.save();
      ctx.strokeStyle='#83ffc5';
      ctx.setLineDash([5,6]);
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(player.x,player.y);
      ctx.lineTo(cargoRoute.to.x,cargoRoute.to.y);
      ctx.stroke();
      ctx.restore()
    }
  }
}


function drawEnemyCreatureBody(e,target,spriteMode=false){
  const ctx=target;
  const color=e.slow>0?'#8cecff':(e.color||'#93a8ff'),role=e.role||'chaser',worldIndex=Math.max(0,currentWorld),now=performance.now()*.001;
  const dark=['#5c1c2b','#174565','#174b36','#28123f'][worldIndex]||'#17152b';
  const light=['#ffd08a','#d4fbff','#d5ff9d','#ffd2ff'][worldIndex]||'#dce7ff';
  const px=Math.max(2,Math.round(e.r/4)),r=e.r;
  ctx.save();
  ctx.translate(spriteMode?target.canvas.width/2:Math.round(e.x),spriteMode?target.canvas.height/2:Math.round(e.y));
  ctx.rotate((role==='runner'||role==='hunter'?Math.sin(now*4+(e.x||0))*.08:0));
  ctx.shadowColor=color;
  ctx.shadowBlur=e.isMiniBoss?12:5;
  ctx.fillStyle=color;
  ctx.strokeStyle=light;
  ctx.lineWidth=Math.max(1,px*.55);
  ctx.lineJoin='miter';
  const poly=pts=>{
    ctx.beginPath();
    ctx.moveTo(pts[0][0]*r,pts[0][1]*r);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]*r,pts[i][1]*r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  const spike=(x1,y1,x2,y2,x3,y3)=>poly([[x1,y1],[x2,y2],[x3,y3]]);
  if(e.isMiniBoss){
    const pulse=.5+.5*Math.sin(now*3.2),wing=1+pulse*.12;
    ctx.shadowBlur=22;
    ctx.shadowColor=color;
    if(worldIndex===0){ // Cinder Juggernaut: unmistakable fire-dragon silhouette
      poly([[-.42,-.48],[-1.25,-1.15],[-1.05,-.35],[-1.42,.18],[-.72,.04],[-.45,.58],[0,.82],[.45,.58],[.72,.04],[1.42,.18],[1.05,-.35],[1.25,-1.15],[.42,-.48],[.18,-.9],[-.18,-.9]]);
      poly([[-.34,-.5],[-.48,-1.28],[-.12,-.95],[0,-1.48],[.22,-.98],[.52,-1.2],[.36,-.48],[.55,-.05],[.22,.35],[-.22,.35],[-.55,-.05]]);
      ctx.fillStyle='#ffdf87';
      ctx.beginPath();
      ctx.moveTo(-r*.12,-r*.48);
      ctx.lineTo(0,-r*.08);
      ctx.lineTo(r*.12,-r*.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff3bc';
      ctx.fillRect(-r*.34,-r*.22,r*.16,r*.11);
      ctx.fillRect(r*.18,-r*.22,r*.16,r*.11);
      ctx.strokeStyle='#ffdb72';
      ctx.lineWidth=px*1.3;
      ctx.beginPath();
      ctx.moveTo(-r*.25,r*.45);
      ctx.lineTo(-r*.7,r*.95);
      ctx.lineTo(-r*.22,r*.72);
      ctx.moveTo(r*.25,r*.45);
      ctx.lineTo(r*.7,r*.95);
      ctx.lineTo(r*.22,r*.72);
      ctx.stroke();
    }else if(worldIndex===1){ // Cryo Warden: armoured ice leviathan with crystal crown
      poly([[-.28,-.45],[-.7,-1.28],[-.16,-.88],[0,-1.52],[.2,-.88],[.7,-1.28],[.3,-.42],[.95,-.1],[.65,.7],[.22,.95],[0,.6],[-.22,.95],[-.65,.7],[-.95,-.1]]);
      for(let k=-1;k<=1;k++){ctx.fillStyle=k===0?'#f2ffff':'#a5f4ff';poly([[k*.34,-.45],[k*.62,-.98],[k*.48,-.22]]);}
      ctx.strokeStyle='#efffff';
      ctx.lineWidth=px;
      ctx.beginPath();
      ctx.moveTo(-r*.75,0);
      ctx.lineTo(-r*1.35,-r*.25);
      ctx.lineTo(-r*.95,r*.48);
      ctx.moveTo(r*.75,0);
      ctx.lineTo(r*1.35,-r*.25);
      ctx.lineTo(r*.95,r*.48);
      ctx.stroke();
      ctx.fillStyle='#eaffff';
      ctx.fillRect(-r*.3,-r*.12,r*.18,r*.13);
      ctx.fillRect(r*.12,-r*.12,r*.18,r*.13);
    }else if(worldIndex===2){ // Verdant Executioner: antlered thorn titan
      poly([[-.48,-.4],[-1.05,-1.2],[-.88,-.52],[-1.35,-.72],[-.92,-.12],[-1.1,.55],[-.5,.35],[-.2,.88],[0,.55],[.2,.88],[.5,.35],[1.1,.55],[.92,-.12],[1.35,-.72],[.88,-.52],[1.05,-1.2],[.48,-.4]]);
      ctx.strokeStyle='#baff9f';
      ctx.lineWidth=px*1.5;
      ctx.beginPath();
      ctx.moveTo(-r*.3,-r*.5);
      ctx.lineTo(-r*.7,-r*1.2);
      ctx.lineTo(-r*.72,-r*.85);
      ctx.moveTo(r*.3,-r*.5);
      ctx.lineTo(r*.7,-r*1.2);
      ctx.lineTo(r*.72,-r*.85);
      ctx.moveTo(-r*.5,r*.18);
      ctx.quadraticCurveTo(-r*1.35,r*.35,-r*1.12,r*.92);
      ctx.moveTo(r*.5,r*.18);
      ctx.quadraticCurveTo(r*1.35,r*.35,r*1.12,r*.92);
      ctx.stroke();
      ctx.fillStyle='#d5ff9d';
      ctx.beginPath();
      ctx.ellipse(0,0,r*.24,r*.38,0,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#efffd0';
      ctx.fillRect(-r*.3,-r*.2,r*.16,r*.1);
      ctx.fillRect(r*.14,-r*.2,r*.16,r*.1);
    }else{ // Rift Colossus: fractured eldritch crown and floating void shards
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2+now*.18;
        ctx.save();
        ctx.rotate(a);
        poly([[-.32,-.42],[-.82,-1.25],[-.48,-1.08],[-.12,-1.48],[.1,-.72],[.5,-.35],[.42,.38],[0,.62],[-.42,.38]]);
        ctx.restore();
      }
      ctx.strokeStyle='#ff9bdd';
      ctx.lineWidth=px;
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2-now*.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);
        ctx.lineTo(Math.cos(a)*r*1.42,Math.sin(a)*r*1.42);
        ctx.lineTo(Math.cos(a+.3)*r*1.15,Math.sin(a+.3)*r*1.15);
        ctx.stroke();
      }
      ctx.fillStyle='#fff0ff';
      ctx.beginPath();
      ctx.moveTo(0,-r*.42);
      ctx.lineTo(r*.2,0);
      ctx.lineTo(0,r*.4);
      ctx.lineTo(-r*.2,0);
      ctx.closePath();
      ctx.fill();
    }
    // Animated appendages make minibosses read as living, dangerous creatures rather than a core with a label.
    ctx.save();
    ctx.shadowBlur=14;
    ctx.shadowColor=color;
    ctx.strokeStyle=color;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    const tendrils=worldIndex===0?4:worldIndex===1?3:worldIndex===2?5:6;
    for(let t=0;t<tendrils;t++){
      const side=t%2===0?-1:1,slot=Math.floor(t/2),baseX=side*r*(.42+slot*.12),baseY=r*(.05+slot*.22);
      const sway=Math.sin(now*3.5+t*1.7)*r*.28,reach=r*(.62+(slot%3)*.18);
      ctx.lineWidth=Math.max(1.5,px*(worldIndex===3?1.05:.8));
      ctx.beginPath();
      ctx.moveTo(baseX,baseY);
      ctx.bezierCurveTo(baseX+side*reach*.4,baseY+sway,baseX+side*reach*.65,baseY-sway-reach*.25,baseX+side*(reach+sway*.35),baseY+side*Math.cos(now*2+t)*r*.45);
      ctx.stroke();
      const tipX=baseX+side*(reach+sway*.35),tipY=baseY+side*Math.cos(now*2+t)*r*.45;
      ctx.fillStyle=worldIndex===0?'#ffe18b':worldIndex===1?'#eaffff':worldIndex===2?'#caff9d':'#ffb5f1';
      ctx.beginPath();
      ctx.moveTo(tipX,tipY);
      ctx.lineTo(tipX-side*px*1.8,tipY-px*2);
      ctx.lineTo(tipX-side*px*.5,tipY+px*2.2);
      ctx.closePath();
      ctx.fill();
    }
    // World-specific face/core glow, plus a pulsing outer threat ring.
    ctx.globalAlpha=.72+.2*Math.sin(now*4);
    ctx.lineWidth=px;
    ctx.strokeStyle=worldIndex===0?'#ff9b58':worldIndex===1?'#a5f4ff':worldIndex===2?'#aaff7b':'#f28cff';
    ctx.beginPath();
    ctx.arc(0,0,r*(1.18+.05*Math.sin(now*3)),0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    // Shared boss markings, glowing eyes and a clear elite silhouette.
    ctx.shadowBlur=0;
    ctx.strokeStyle=light;
    ctx.lineWidth=px*1.2;
    ctx.beginPath();
    ctx.arc(0,0,r*.56,0,Math.PI*2);
    ctx.stroke();
  }else if(role==='tank'){
    poly([[-.72,-.48],[-.42,-.92],[.42,-.92],[.72,-.48],[.86,.35],[.4,.85],[-.4,.85],[-.86,.35]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.48,-r*.25,r*.96,r*.5);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.32,-r*.12,r*.18,r*.12);
    ctx.fillRect(r*.14,-r*.12,r*.18,r*.12);
    ctx.strokeStyle=dark;
    ctx.lineWidth=px;
    ctx.strokeRect(-r*.62,-r*.58,r*1.24,r*1.16);
    for(let k=-1;k<=1;k++)spike(k*.38,-.72,k*.38,-1.18,k*.18,-.76);
  }else if(role==='shooter'){
    poly([[-.15,-1],[.72,-.48],[.72,.48],[-.15,1],[-.7,.45],[-.7,-.45]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,0,r*.48,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(-r*.12,-r*.18,r*.58,r*.36);
    ctx.fillStyle=dark;
    ctx.fillRect(r*.1,-r*.08,r*.42,r*.16);
    for(let k=0;k<3;k++){ctx.globalAlpha=.75;ctx.fillStyle=light;ctx.fillRect(-r*.8,(k-1)*r*.34,px*1.5,px*1.5);}
    ctx.globalAlpha=1;
  }else if(role==='artillery'){
    poly([[0,-1], [.48,-.45],[.9,-.2],[.62,.18],[.65,.72],[0,.48],[-.65,.72],[-.62,.18],[-.9,-.2],[-.48,-.45]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,-r*.1,r*.38,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.strokeStyle=light;
    ctx.lineWidth=px*1.3;
    ctx.beginPath();
    ctx.moveTo(0,-r*.18);
    ctx.lineTo(r*.8,-r*.82);
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(r*.58,-r*.96,r*.38,px*1.5);
  }else if(role==='runner'||role==='hunter'){
    poly([[-.15,-1],[.42,-.32],[.92,-.12],[.35,.18],[.7,.82],[0,.55],[-.7,.95],[-.42,.2],[-.88,-.2],[-.35,-.32]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.22,-r*.22,r*.68,r*.25);
    ctx.fillStyle=light;
    ctx.fillRect(r*.12,-r*.18,r*.24,r*.12);
    spike(-.3,.35,-.85,.8,-.32,.58);
    spike(.25,.15,.85,.58,.3,.45);
  }else if(role==='rammer'){
    poly([[-.95,-.45],[-.48,-.75],[.2,-.7],[.68,-.38],[1,0],[.68,.38],[.2,.7],[-.48,.75],[-.95,.45],[-.68,0]]);
    spike(.35,-.45,1.2,-.75,.72,-.12);
    spike(.35,.45,1.2,.75,.72,.12);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.35,-r*.2,r*.68,r*.4);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.2,-r*.08,r*.45,px*1.5);
  }else if(role==='warden'){
    poly([[0,-1],[.62,-.62],[.82,0],[.62,.62],[0,1],[-.62,.62],[-.82,0],[-.62,-.62]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,0,r*.53,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.strokeStyle=light;
    ctx.lineWidth=px;
    ctx.beginPath();
    ctx.moveTo(-r*.32,0);
    ctx.lineTo(0,-r*.3);
    ctx.lineTo(r*.32,0);
    ctx.lineTo(0,r*.3);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(-px,-r*.15,px*2,px*2);
  }else{
    poly([[0,-1],[.34,-.42],[.95,-.35],[.52,.12],[.68,.78],[0,.48],[-.68,.78],[-.52,.12],[-.95,-.35],[-.34,-.42]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.43,-r*.2,r*.86,r*.42);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.3,-r*.08,r*.2,px*1.4);
    ctx.fillRect(r*.1,-r*.08,r*.2,px*1.4);
  }
  // Each world gets a different visual signature, not just a palette swap.
  ctx.shadowBlur=0;
  ctx.strokeStyle=light;
  ctx.lineWidth=px;
  if(worldIndex===0){ // scorched: magma seams and horned crown
    ctx.strokeStyle='#ffcf79';
    ctx.beginPath();
    ctx.moveTo(-r*.22,-r*.45);
    ctx.lineTo(-r*.02,-r*.08);
    ctx.lineTo(-r*.22,r*.22);
    ctx.moveTo(r*.2,-r*.3);
    ctx.lineTo(r*.02,r*.08);
    ctx.stroke();
    if(role!=='artillery') {spike(-.35,-.58,-.58,-1.12,-.18,-.7);spike(.35,-.58,.58,-1.12,.18,-.7);}
  }else if(worldIndex===1){ // cryo: crystalline fins
    ctx.strokeStyle='#d4fbff';
    ctx.fillStyle='#83eaff';
    spike(-.5,-.35,-1.05,-.88,-.55,-.08);
    spike(.5,-.35,1.05,-.88,.55,-.08);
    ctx.fillStyle='#efffff';
    ctx.fillRect(-px,-r*.55,px*2,px*2);
  }else if(worldIndex===2){ // verdant: thorns and a glowing seed-core
    ctx.strokeStyle='#b8ff9d';
    ctx.fillStyle='#9df0b1';
    spike(-.35,-.5,-.85,-.95,-.2,-.66);
    spike(.35,.5,.85,.95,.2,.66);
    ctx.fillStyle='#163e2d';
    ctx.beginPath();
    ctx.ellipse(0,0,r*.22,r*.34,-.35,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle='#d5ff9d';
    ctx.stroke();
  }else{ // event horizon: fractured void halo
    ctx.strokeStyle='#ff9bdd';
    ctx.beginPath();
    ctx.arc(0,0,r+px*2,now,-now+Math.PI*1.4);
    ctx.stroke();
    ctx.strokeStyle='#d6a6ff';
    ctx.beginPath();
    ctx.moveTo(-r*.7,-r*.7);
    ctx.lineTo(r*.7,r*.7);
    ctx.moveTo(r*.7,-r*.7);
    ctx.lineTo(-r*.7,r*.7);
    ctx.stroke();
  }
  ctx.restore();
}
// Cache static standard-enemy bodies; animated overlays and special enemies stay live.

function drawEnemyCreature(e,flash=0){
  const role=e.role||'chaser',worldIndex=Math.max(0,currentWorld);
  const strip=e.pale?paleHull(fleetArt[e.pattern]):e.titan?fleetArt[e.pattern]:e.isMiniBoss?coreMedia.bosses?.[e.art??worldIndex]:
  fleetArt.ships.get(e.type)||coreMedia.drones?.get(role);
  if(spriteLost(strip)){
    drawEnemyCreatureBody(e,ctx,false);
    return;
  }
  if(strip){
    const size=e.span??Math.round(e.r*(e.titan?4.1:e.pattern?2.85:e.isMiniBoss?2.45:3.1));
    const x=Math.round(e.x-size/2),y=Math.round(e.y-size/2);
    const still=reducedMotion.matches||e.frozen>0;
    const frame=frameNumber(combatVisuals.time,e.span?11:e.titan?16:10,still,e.titan?strip.width/strip.height:8);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    drawFrame(ctx,strip,frame,x,y,size);
    flashHull(ctx,strip,frame,x,y,size,flash);
    ctx.restore();
    return;
  }
  if(e.isMiniBoss||role==='runner'||role==='hunter'||worldIndex===3){
    drawEnemyCreatureBody(e,ctx,false);
    return;
  }
  const radius=Math.max(2,Math.round(e.r||8));
  const color=e.slow>0?'#8cecff':(e.color||'#93a8ff');
  const key=[worldIndex,role,radius,color].join('|');
  let sprite=enemyBodySpriteCache.get(key);
  if(!sprite){
    const size=Math.ceil(radius*4.2),canvas=document.createElement('canvas');
    canvas.width=size;
    canvas.height=size;
    const spriteCtx=canvas.getContext('2d');
    if(!spriteCtx){drawEnemyCreatureBody(e,ctx,false);return;}
    drawEnemyCreatureBody(e,spriteCtx,true);
    sprite=canvas;
    enemyBodySpriteCache.set(key,sprite);
    if(enemyBodySpriteCache.size>160)enemyBodySpriteCache.delete(enemyBodySpriteCache.keys().next().value);
  }
  ctx.drawImage(sprite,Math.round(e.x)-sprite.width/2,Math.round(e.y)-sprite.height/2);
}

function paintStunStar(g,scale){
  g.strokeStyle='#ffe7a0';
  g.fillStyle='#fff3bd';
  g.shadowColor='#ffe7a0';
  g.shadowBlur=8*scale;
  g.beginPath();
  g.moveTo(0,-4.5);
  g.lineTo(1.4,-1.4);
  g.lineTo(4.5,0);
  g.lineTo(1.4,1.4);
  g.lineTo(0,4.5);
  g.lineTo(-1.4,1.4);
  g.lineTo(-4.5,0);
  g.lineTo(-1.4,-1.4);
  g.closePath();
  g.fill();
  g.stroke();
}

// A short local charge cue. No ordinary hostile projects a lane across the room.
function drawPatrolCue(g,e){
  const radius=Math.round(e.r)+4;
  const color=e.husk?'#ccff69':e.stolen?'#ff79c8':e.wardTime>0?'#c0a2ff':e.telegraph>0?'#ffd16a':'#ff647b';
  g.save();
  g.translate(Math.round(e.x),Math.round(e.y));
  for(const side of [-1,1]){
    g.fillStyle='#101327';
    g.fillRect(side*radius-3,-5,6,10);
    g.fillStyle=color;
    g.fillRect(side*radius-2,-4,4,8);
    g.fillStyle='#fff8de';
    g.fillRect(side*radius-1,-3,2,4);
  }
  g.restore();
}

function drawFirstAid(g,x,y,falseKit){
  g.save();g.translate(Math.round(x),Math.round(y));
  g.fillStyle='#082331';g.fillRect(-11,-8,22,17);g.fillRect(-5,-11,10,4);
  g.fillStyle='#68efd0';g.fillRect(-9,-7,18,14);g.fillRect(-4,-10,8,2);
  g.fillStyle='#127477';g.fillRect(-8,-6,16,12);
  g.fillStyle='#e3ffef';g.fillRect(-2,-5,4,10);g.fillRect(-5,-2,10,4);
  g.fillStyle=falseKit?'#ff4580':'#9dffe4';g.fillRect(6,4,2,2);
  g.restore();
}

// Delusion stays behind the hull. Bake the soft light and the two pixel
// crescents together once, even when a rift turns an entire group.
function paintDelusionGlow(g){
  const light=g.createRadialGradient(32,32,0,32,32,32);
  light.addColorStop(0,'#83ffffc9');
  light.addColorStop(.34,'#29ffeeba');
  light.addColorStop(.51,'#03dff479');
  light.addColorStop(.76,'#3777f43d');
  light.addColorStop(1,'#106aff00');
  g.fillStyle=light;
  g.fillRect(0,0,64,64);
  for(const side of [-1,1]){
    for(let dy=-11;dy<=11;dy++){
      const dx=Math.round(Math.sqrt(16*16-dy*dy));
      g.fillStyle='#0c689c';
      g.fillRect(31+side*(dx+1),32+dy,3,1);
      g.fillStyle=Math.abs(dy)>7?'#4ee7ff':'#bcffff';
      g.fillRect(31+side*dx,32+dy,2,1);
    }
    const x=32+side*20;
    g.fillStyle='#ff59ce';
    g.fillRect(x-1,28,2,9);
    g.fillRect(x-3,31,6,3);
    g.fillStyle='#fff4ff';
    g.fillRect(x-1,31,2,3);
  }
}

function drawEnemyFleet(){
  let star,spin,hexGlow,deluded;
  for(const e of enemies){
    if(e.inactive)continue;
    if(e.delusion>0&&e.hp>0&&!e.dead&&!e.husk&&
       e.x>=-e.r&&e.x<=W+e.r&&e.y>=-e.r&&e.y<=H+e.r){
      (deluded??=[]).push(e);
      hexGlow??=getRenderSprite('siren-delusion',64,64,paintDelusionGlow);
      if(hexGlow&&!spriteLost(hexGlow)){
        const radius=2*(e.r+(e.isElite||e.elite?10:7));
        ctx.save();
        ctx.globalAlpha*=combatVisuals.reduced?1:.88+.12*Math.sin(combatVisuals.time*5);
        ctx.imageSmoothingEnabled=false;
        ctx.drawImage(hexGlow,Math.round(e.x)-radius,Math.round(e.y)-radius,radius*2,radius*2);
        ctx.restore();
      }
    }
    if(e.hp>0&&(e.stunned||0)>0){
      if(core?.id==='flash'){drawShockCage(ctx,e,combatVisuals);continue;}
      // Share one glowing star across the whole group. Only its orbit changes.
      if(spin===undefined){
        spin=performance.now()*.006;
        star=getRenderSprite('stun-star',80,80,g=>{
          g.translate(40,40);
          g.scale(2,2);
          paintStunStar(g,2);
        });
        if(spriteLost(star))star=null;
      }
      for(let si=0;si<3;si++){
        const a=spin+si*Math.PI*2/3,sx=e.x+Math.cos(a)*12,sy=e.y-e.r-13+Math.sin(a)*4;
        ctx.save();
        ctx.translate(sx,sy);
        ctx.rotate(a+spin*.5);
        if(star){
          ctx.imageSmoothingEnabled=true;
          ctx.drawImage(star,-20,-20,40,40);
        }else paintStunStar(ctx,1);
        ctx.restore();
      }
    }
    if(e.isElite&&e.hp>0){
      ctx.save();
      const pulse=.5+.5*Math.sin(performance.now()*.009+(e.x+e.y)*.01);
      ctx.strokeStyle='#ffb45f';
      ctx.shadowColor='#ff6b45';
      ctx.shadowBlur=9+pulse*8;
      ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+5+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(e.role==='warden'&&e.hp>0){
      ctx.save();
      ctx.strokeStyle='#b8a0ff';
      ctx.globalAlpha=.45;
      ctx.lineWidth=1.5;
      ctx.setLineDash([4,4]);
      ctx.beginPath();
      ctx.arc(e.x,e.y,112,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(e.shieldHp>0){
      ctx.save();
      ctx.strokeStyle='#b8a0ff';
      ctx.shadowColor='#b8a0ff';
      ctx.shadowBlur=8;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+4,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
  }
  for(let e of enemies){
    const extent=e.span?e.span/2+24:96;
    if(!e.salvo&&(e.x < -extent||e.x>W+extent||e.y < -extent||e.y>H+extent))continue;
    if(e.inactive){
      if(e.role==='mimic')drawFirstAid(ctx,e.x,e.y,true);
      continue;
    }
    drawElementalEffectIcons(e);
    if((e.vineBound||0)>0&&e.hp>0){
      ctx.save();
      const pulse=.5+.18*Math.sin(performance.now()*.012);
      ctx.strokeStyle='#70e58a';
      ctx.shadowColor='#70e58a';
      ctx.shadowBlur=10;
      ctx.lineWidth=2.2;
      ctx.globalAlpha=.88;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+7+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.42;
      ctx.lineWidth=1;
      ctx.setLineDash([3,3]);
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+12+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if((e.lumineStacks||0)>0){
      ctx.save();
      ctx.strokeStyle='#fff1f7';
      ctx.lineWidth=1.5;
      ctx.shadowColor='#ffb5cf';
      ctx.shadowBlur=5;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+4+(e.lumineStacks||0)*2,0,Math.PI*2);
      ctx.stroke();
      ctx.fillStyle='#fff0fa';
      ctx.font='bold 9px monospace';
      ctx.textAlign='center';
      ctx.fillText('✧'+e.lumineStacks,e.x,e.y-e.r-14);
      ctx.restore()
    }
    if(e.novaVuln>0){
      ctx.save();
      ctx.strokeStyle='#fff7cf';
      ctx.lineWidth=2;
      ctx.shadowColor='#fff0a6';
      ctx.shadowBlur=10;
      ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);
      ctx.restore()
    }
    combatVisuals.drawContact(ctx,e,drawEnemyCreature);
    if(e.huntMark){
      ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y)+e.r+9);
      ctx.fillStyle='#160f24';ctx.fillRect(-6,-4,12,9);
      ctx.fillStyle='#ffe46e';ctx.fillRect(-4,-1,8,3);ctx.fillRect(-2,-3,4,7);
      ctx.restore();
    }
    if(e.isMiniBoss||e.titan){
      drawBossWarning(ctx,e,combatVisuals);
      if(e.salvo)drawSalvoCharge(ctx,e,combatVisuals);
    }else drawPatrolAttack(ctx,e,combatVisuals);
    if(e.telegraph>0||e.chargeWindup>0||e.stolen||e.husk||e.wardTime>0)drawPatrolCue(ctx,e);
    ctx.fillStyle='#dce7ff';
    ctx.font=e.isMiniBoss?'12px Relay,monospace':'10px Relay,monospace';
    ctx.textAlign='center';
    if(e.titan&&e.hp>0){
      drawTitanPlate(ctx,e,H);
    }else if(survival&&e.isMiniBoss){
      const y=e.y+e.r+29;
      ctx.fillStyle='#090d21d9';
      ctx.fillRect(e.x-47,y-12,94,16);
      ctx.fillStyle=e.hp<=e.maxHp*.5?'#ff97a9':e.color;
      ctx.fillText(e.type,e.x,y,90);
    }else if(!e.hideLabel&&(!survival||e.isElite)&&!(e.delusion>0)){
      // Siren's timer occupies this slot until the enemy becomes hostile again.
      ctx.fillText(e.type.toUpperCase(),e.x,e.y-e.r-(e.isMiniBoss?15:9));
    }
    if(!e.titan){
      ctx.fillStyle='#111629';
      ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,e.isMiniBoss?68:e.r*2, e.isMiniBoss?5:2);
      ctx.fillStyle=e.isMiniBoss?'#ffbd67':'#ff759b';
      ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,(e.isMiniBoss?68:e.r*2)*Math.max(0,e.hp/e.maxHp),e.isMiniBoss?5:2);
    }
    if((e.shieldHp||0)>0){
      ctx.fillStyle=e.isMiniBoss?'#a8f6ff':'#b8a0ff';
      ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1)),2);
      ctx.save();
      ctx.strokeStyle='rgba(255,255,255,.18)';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+17,0,Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.shadowColor='#ffffff';
      ctx.shadowBlur=7;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+17,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1))));
      ctx.stroke();
      ctx.restore();
      if(e.isMiniBoss){
        ctx.save();
        const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(e.shieldPulse||0));
        ctx.globalAlpha=.65+shieldPulse*.3;
        ctx.strokeStyle='#a8f6ff';
        ctx.fillStyle='rgba(168,246,255,.07)';
        ctx.shadowColor='#72dfff';
        ctx.shadowBlur=16+shieldPulse*10;
        ctx.lineWidth=2.5;
        ctx.beginPath();
        ctx.arc(e.x,e.y,e.r+8+shieldPulse*3,0,Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([3,4]);
        ctx.beginPath();
        ctx.arc(e.x,e.y,e.r+14+shieldPulse*3,-performance.now()*.001,Math.PI*1.25-performance.now()*.001);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawRend(ctx,e);
    if(e.ravenBrandTime>0)drawRavenBrand(ctx,e);
    if(e.slow>0||e.frozen>0)drawIceStatus(ctx,e,combatVisuals);
    if(e.bleedDuration>0)drawBleed(ctx,e,combatVisuals);
    if(e.burn>0){
      let flick=Math.floor(performance.now()/85)%2;
      ctx.strokeStyle=flick?'#ff4d2e':'#ff9c65';
      ctx.lineWidth=2;
      ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);
      ctx.fillStyle='#4b1720';
      ctx.fillRect(e.x-20,e.y-e.r-20,40,10);
      ctx.fillStyle='#d72638';
      ctx.fillRect(e.x-19,e.y-e.r-19,38,8);
      ctx.fillStyle='#fff2bd';
      ctx.font='9px monospace';
      ctx.textAlign='center';
      ctx.fillText(`BURN ${e.burn.toFixed(1)}s`,e.x,e.y-e.r-13);
      ctx.fillStyle=flick?'#ff4d2e':'#ff9c65';
      ctx.fillRect(e.x-3,e.y-e.r-8,3,4);
      ctx.fillRect(e.x+2,e.y-e.r-10,3,5)
    }
  }
  return deluded;
}


function drawPlayerAttacks(ctx){
  for(const arc of lightningArcs){
    drawFlashArc(ctx,arc,combatVisuals);
    if(core?.id==='flash')finishBolt(ctx,arc,player);
  }
  for(const beam of lasers){
    const fade=Math.max(0,beam.life/beam.maxLife);
    const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;
    if(!combatVisuals.beam(ctx,'nova',beam.x,beam.y,x2,y2,fade,!beam.isSideCannon)){
      ctx.save();
      ctx.globalAlpha=fade;
      ctx.strokeStyle='#efe39b';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(beam.x,beam.y);
      ctx.lineTo(x2,y2);
      ctx.stroke();
      ctx.restore();
    }
    combatVisuals.streak(ctx,'nova',beam.x,beam.y,x2,y2,fade);
  }
  for(const trail of dashTrails){
    drawDash(ctx,core?.id,trail,combatVisuals);
  }
  for(let b of bullets){
    if(signatures.projectile(ctx,player,core?.id,b,camera))continue;
    if(combatVisuals.projectile(ctx,b,player?.elementalCubeSizeBonus,player))continue;
    ctx.save();
    if(b.type!=='ray'&&b.type!=='lumine'&&!b.natureDroneShot){
      const ang=Math.atan2(b.vy,b.vx),len=b.type==='prism'?13:11;
      ctx.save();
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=.28;
      ctx.strokeStyle=b.color||'#8cecff';
      ctx.lineWidth=2.4;
      ctx.lineCap='round';
      ctx.shadowColor=b.color||'#8cecff';
      ctx.shadowBlur=8;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(-2,0);
      ctx.stroke();
      ctx.globalAlpha=.58;
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(-len*.75,0);
      ctx.lineTo(-1,0);
      ctx.stroke();
      ctx.restore();
    }
    if(b.type==='ray'){
      const ang=Math.atan2(b.vy,b.vx),len=34;
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=.3;
      ctx.strokeStyle='#a95cff';
      ctx.lineWidth=8;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(4,0);
      ctx.stroke();
      ctx.globalAlpha=.95;
      ctx.strokeStyle='#ffb84d';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(4,0);
      ctx.stroke();
      ctx.strokeStyle='#fff1ff';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(-len+2,0);
      ctx.lineTo(3,0);
      ctx.stroke();
      ctx.fillStyle='#f5dfff';
      ctx.fillRect(-2,-2,5,4)
    }else if(b.type==='lumine'){
      const t=performance.now(),ang=Math.atan2(b.vy,b.vx),blink=.62+.38*(.5+.5*Math.sin(t*.024+(b.x+b.y)*.025)),lifeFade=Math.max(.45,Math.min(1,(b.life||1)/1.6));
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=blink*lifeFade;/* Auralis: blinking four-point star with glittering stardust */
      ctx.save();
      ctx.globalAlpha=lifeFade*.38;
      ctx.strokeStyle='#fff1f7';
      ctx.lineWidth=2.4;
      ctx.lineCap='round';
      ctx.shadowColor='#fff1f7';
      ctx.shadowBlur=13;
      ctx.beginPath();
      ctx.moveTo(-19,0);
      ctx.quadraticCurveTo(-11,-2,-5,0);
      ctx.stroke();
      ctx.restore();
      for(let s=0;s<4;s++){
        const phase=t*.0035+s*2.399+(b.x-b.y)*.018,orbit=7+(s%2)*2,sx=Math.cos(phase)*orbit-2,sy=Math.sin(phase)*orbit*.72;
        ctx.save();
        ctx.globalAlpha=lifeFade*(.18+.22*(.5+.5*Math.sin(t*.018+s*1.7)));
        ctx.fillStyle=s%2?'#fff4fc':'#ffb8e4';
        ctx.shadowColor='#fff1f7';
        ctx.shadowBlur=3;
        ctx.beginPath();
        ctx.arc(sx,sy,s%3===0?1:.65,0,Math.PI*2);
        ctx.fill();
        ctx.restore()
      }
      const pulse=.88+.12*Math.sin(t*.022+(b.x+b.y)*.04),r=9.2*pulse;
      ctx.save();
      ctx.scale(1,pulse);
      ctx.shadowColor='#fff1f7';
      ctx.shadowBlur=18+blink*13;
      ctx.fillStyle='#fff1f7';
      ctx.beginPath();
      ctx.moveTo(0,-r);
      ctx.lineTo(r*.22,-r*.22);
      ctx.lineTo(r,0);
      ctx.lineTo(r*.22,r*.22);
      ctx.lineTo(0,r);
      ctx.lineTo(-r*.22,r*.22);
      ctx.lineTo(-r,0);
      ctx.lineTo(-r*.22,-r*.22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff1fa';
      ctx.shadowColor='#ffffff';
      ctx.shadowBlur=11;
      ctx.beginPath();
      ctx.moveTo(0,-r*.68);
      ctx.lineTo(r*.15,0);
      ctx.lineTo(0,r*.68);
      ctx.lineTo(-r*.15,0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();
      continue;
    }else if(b.natureDroneShot){
      const ang=Math.atan2(b.vy,b.vx);
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.shadowColor='#39ff79';
      ctx.shadowBlur=18;
      ctx.strokeStyle='#baffca';
      ctx.lineWidth=2.2;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(-15,0);
      ctx.quadraticCurveTo(-8,-4,0,0);
      ctx.quadraticCurveTo(4,3,8,0);
      ctx.stroke();
      ctx.strokeStyle='#39ff79';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(-7,-1);
      ctx.quadraticCurveTo(-5,-7,0,-4);
      ctx.moveTo(0,2);
      ctx.quadraticCurveTo(4,7,7,3);
      ctx.stroke();
      ctx.fillStyle='#39ff79';
      ctx.beginPath();
      ctx.moveTo(10,0);
      ctx.lineTo(2,-4);
      ctx.lineTo(-3,0);
      ctx.lineTo(2,4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#edfff0';
      ctx.beginPath();
      ctx.arc(3,0,1.8,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
      continue;
    }else if(b.type==='aether'){
      const t=performance.now()*.001,ang=Math.atan2(b.vy,b.vx),pulse=.85+.15*Math.sin(t*16+b.x*.04),r=b.isSideCannon?4.1:6.2;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(ang);
      ctx.globalAlpha=b.aetherOverclocked ? .98 : .9;
      ctx.shadowColor=b.aetherOverclocked?'#ffffff':'#fff0a6';
      ctx.shadowBlur=b.aetherOverclocked?22:15;
      ctx.strokeStyle=b.aetherOverclocked?'rgba(255,255,255,.9)':'rgba(255,240,166,.78)';
      ctx.lineWidth=b.isSideCannon ? .8 : 1.15;
      ctx.beginPath();
      ctx.ellipse(0,0,r*1.7,r*.48,t*2.8,.15,Math.PI*1.85);
      ctx.stroke();
      ctx.fillStyle='#07070b';
      ctx.beginPath();
      ctx.arc(0,0,r*.63,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle=b.aetherOverclocked?'#ffffff':'#fff0a6';
      ctx.beginPath();
      ctx.moveTo(r*1.15,0);
      ctx.lineTo(0,-r*.72);
      ctx.lineTo(-r*.62,0);
      ctx.lineTo(0,r*.72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffffff';
      ctx.beginPath();
      ctx.moveTo(r*.55,0);
      ctx.lineTo(0,-r*.42);
      ctx.lineTo(-r*.32,0);
      ctx.lineTo(0,r*.42);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha=.8;
      ctx.fillStyle='#fff7cf';
      ctx.beginPath();
      ctx.arc(-r*.85,Math.sin(t*10+b.y*.03)*r*.28,r*.16*pulse,0,Math.PI*2);
      ctx.fill();
    }else if(core?.id==='ember'&&b.type!=='ray'){
      const t=performance.now(),blink=.58+.42*(.5+.5*Math.sin(t*.026+(b.x+b.y)*.035)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.15):4;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.globalAlpha=blink*fade;
      const g=ctx.createRadialGradient(-r*.25,-r*.25,1,0,0,r*2.5);
      g.addColorStop(0,'#fff8ce');
      g.addColorStop(.25,'#ffe36b');
      g.addColorStop(.62,'#ff7a2f');
      g.addColorStop(1,'#ff3b18');
      ctx.shadowColor='#ff692d';
      ctx.shadowBlur=13+blink*10;
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.arc(0,0,r*(1+.08*Math.sin(t*.03)),0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha*=.85;
      ctx.strokeStyle='#fff1b0';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(0,0,r*1.35,0,Math.PI*2);
      ctx.stroke();
    }else if(core?.id==='frost'&&b.type!=='ray'){
      const t=performance.now(),blink=.55+.45*(.5+.5*Math.sin(t*.024+(b.x-b.y)*.03)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.35):4;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.globalAlpha=blink*fade;
      ctx.shadowColor='#80eaff';
      ctx.shadowBlur=14+blink*11;
      ctx.strokeStyle='#6fe5ff';
      ctx.lineWidth=1.6;
      ctx.lineCap='round';
      for(let a=0;a<6;a++){
        const ang=a*Math.PI/3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang)*r*.18,Math.sin(ang)*r*.18);
        ctx.lineTo(Math.cos(ang)*r*1.35,Math.sin(ang)*r*1.35);
        ctx.stroke();
        const tipX=Math.cos(ang)*r*1.35,tipY=Math.sin(ang)*r*1.35;
        for(const side of [-1,1]){
          ctx.beginPath();
          ctx.moveTo(tipX,tipY);
          ctx.lineTo(tipX-Math.cos(ang-.58*side)*r*.48,tipY-Math.sin(ang-.58*side)*r*.48);
          ctx.stroke();
        }
      }
      ctx.fillStyle='#eaffff';
      ctx.beginPath();
      ctx.arc(0,0,r*.32,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle='#fff';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.arc(0,0,r*1.48,0,Math.PI*2);
      ctx.stroke();
    }else if(b.type==='ice'){
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      const s=b.frostEmpowered?1.9:1.35;
      const pulse=.88+.12*Math.sin(performance.now()*.012+(b.x+b.y)*.025);
      ctx.globalAlpha=.94;
      ctx.shadowColor='#9beeff';
      ctx.shadowBlur=b.frostEmpowered?22:13;
      ctx.fillStyle=b.frostEmpowered?'rgba(220,251,255,.96)':'rgba(150,232,250,.92)';
      ctx.strokeStyle='#f7ffff';
      ctx.lineWidth=1.05;
      ctx.beginPath();
      ctx.moveTo(0,-11*s*pulse);
      ctx.lineTo(4.2*s,-3.1*s);
      ctx.lineTo(3.2*s,5.5*s);
      ctx.lineTo(0,10*s);
      ctx.lineTo(-3.2*s,5.5*s);
      ctx.lineTo(-4.2*s,-3.1*s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.88)';
      ctx.beginPath();
      ctx.moveTo(0,-9*s);
      ctx.lineTo(2.1*s,-2.7*s);
      ctx.lineTo(.55*s,5.9*s);
      ctx.lineTo(0,8*s);
      ctx.lineTo(-.7*s,1*s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.82)';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.moveTo(0,-8*s);
      ctx.lineTo(0,8*s);
      ctx.moveTo(-3.1*s,-2.5*s);
      ctx.lineTo(0,1*s);
      ctx.lineTo(3.1*s,-2.5*s);
      ctx.stroke();
    }else if(b.type==='prism'){
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      const sz=(b.fromSideCannon?4.3:5.6)*(1+Math.min(.25,(player?.elementalCubeSizeBonus||0)));
      ctx.shadowColor=b.color||'#899aff';
      ctx.shadowBlur=18;
      ctx.fillStyle=b.color||'#899aff';
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff';
      ctx.globalAlpha=.95;
      ctx.beginPath();
      ctx.moveTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.lineTo(-sz*.88,-sz*.35);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle=b.color||'#899aff';
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.lineTo(0,sz);
      ctx.lineTo(-sz*.88,sz*.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.88)';
      ctx.beginPath();
      ctx.moveTo(0,sz*.3);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(sz*.88,sz*.25);
      ctx.lineTo(0,sz);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(sz*.88,sz*.25);
      ctx.lineTo(0,sz);
      ctx.lineTo(-sz*.88,sz*.25);
      ctx.closePath();
      ctx.stroke();
    }else{
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      ctx.shadowColor='#ff4d25';
      ctx.shadowBlur=10;
      ctx.fillStyle='#ff4b25';
      ctx.beginPath();
      ctx.moveTo(6,0);
      ctx.lineTo(1,-3);
      ctx.lineTo(-4,-2);
      ctx.lineTo(-2,0);
      ctx.lineTo(-4,2);
      ctx.lineTo(1,3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffd15c';
      ctx.fillRect(-1,-2,4,4);
      ctx.fillStyle='#fff5d5';
      ctx.fillRect(1,-1,2,2)
    }
    ctx.restore()
  }
  if(player?.ascension>=5){
    for(const b of bullets){
      const id=projectileCore(b);
      if(id===core?.id)finishShot(ctx,id,b,player);
    }
  }
  combatVisuals.drawHits(ctx,player);
  combatVisuals.drawSparks(ctx);
  signatures.draw(ctx);
  for(const m of skillMissiles){
    if(signatures.projectile(ctx,player,core?.id,m,camera))continue;
    const id=m.lightFeather?'remielle':m.autoSalvo?'nova':'nature';
    const fade=m.coasting?Math.min(1,m.life*3):1;
    if(combatVisuals.drawShot(ctx,id,m.x,m.y,m.vx,m.vy,38,fade))continue;
    ctx.save();
    ctx.globalAlpha*=fade;
    ctx.translate(m.x,m.y);
    ctx.rotate(Math.atan2(m.vy,m.vx));
    ctx.fillStyle=m.color||'#ffb84d';
    ctx.shadowColor=m.color||'#ffb84d';
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.moveTo(8,0);
    ctx.lineTo(-5,-3);
    ctx.lineTo(-2,0);
    ctx.lineTo(-5,3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  drawSkillEffects(ctx);
  drawEvolutionSignals(ctx);
}

// Long arcs, homing ribbons and chain links can span the arena. Ordinary
// hits, dash trails and short volleys only need the area they occupy.
function includeAttackEffects(){
  if(player?.ascension>=5||player?.voidWeaponRefinementLevel===5){
    combatPixels.include(player.x,player.y,135);
    if(core.id==='ember'||core.id==='frost'){
      for(const e of enemies)if(e.heat||e.fracture)combatPixels.include(e.x,e.y,(e.r||10)+22);
      if(blackHole&&(blackHole.heat||blackHole.fracture))combatPixels.include(blackHole.x,blackHole.y,blackHole.r+22);
    }
  }
  if(lightningArcs.length||lasers.length||ultFx.length||signatures.count||
     (player?.voidWeaponPassive&&(bullets.length||skillMissiles.length))){
    combatPixels.include(0,0,Infinity);
    return;
  }
  for(const fx of skillFx){
    if(fx.type==='companionSirenRift'){combatPixels.include(fx.x,fx.y,160);continue;}
    if(fx.type==='companionSirenTransit'){combatPixels.include(fx.x,fx.y,48);continue;}
    if(fx.type?.startsWith('companionSiren'))continue; // Drawn with the companion in arena coordinates.
    if(fx.corvus){
      if(fx.type==='featherstep')continue;
      combatPixels.include(fx.x,fx.y,fx.radius+72);
      if(fx.target)combatPixels.include(fx.target.x,fx.target.y,72);
      else if(fx.type==='crowDive'&&fx.tx!==undefined)combatPixels.include(fx.tx,fx.ty,72);
      continue;
    }
    if(fx.ascended&&fx.type!=='bladeSlash'){combatPixels.include(fx.x,fx.y,fx.radius+26);continue;}
    switch(fx.type){
      // Gravity fields and the last freeze are already in the cast pass.
      case 'aetherBlackSun':case 'aetherStasis':case 'aetherCollapse':
      case 'aetherWell':case 'aetherUltWell':case 'frostShatter':break;
      case 'aetherTwinBeam':break;
      case 'frostEmergencyWard':combatPixels.include(player.x,player.y,(fx.radius||40)+12);break;
      case 'glacialDetonation':case 'frostEmpoweredBurst':case 'frostPulse':
        combatPixels.include(fx.x,fx.y,(fx.radius||36)+24);
        break;
      default:combatPixels.include(0,0,Infinity);return;
    }
  }
  for(const b of bullets)combatPixels.include(b.x,b.y,100+(b.r||0)*4);
  for(const m of skillMissiles)combatPixels.include(m.x,m.y,84);
  for(const d of dashTrails)combatPixels.include(d.x,d.y,160);
  for(let i=0;i<combatVisuals.count;i++){
    const hit=combatVisuals.pool[i];
    const center=hit.followCore&&player?player:hit;
    combatPixels.include(center.x,center.y,hit.size);
  }
  for(let i=0;i<combatVisuals.sparkCount;i++){
    const spark=combatVisuals.sparks[i];
    combatPixels.include(spark.x,spark.y,48);
  }
}

function drawProjectiles(){
  for(const h of environmentHazards)drawHazard(ctx,coreMedia.hazards,h,currentWorld,combatVisuals.time,reducedMotion.matches);
  for(const o of xpDrops){
    if(o.medkit){drawFirstAid(ctx,o.x,o.y,false);continue;}
    const reach=o.r*1.5+1;
    if(o.x < -reach||o.x>W+reach||o.y < -reach||o.y>H+reach)continue;
    ctx.save();
    ctx.globalAlpha=Math.min(1,o.life);
    const size=o.r*3+(reducedMotion.matches?0:Math.sin(o.pulse)*1.2);
    if(!drawIcon(ctx,'cube',o.x,o.y,size)){
      ctx.translate(o.x,o.y);
      ctx.rotate(o.pulse*.25);
      ctx.fillStyle='#ff79b8';
      ctx.fillRect(-o.r,-o.r,o.r*2,o.r*2);
      ctx.fillStyle='#fff0fa';
      ctx.fillRect(-1,-1,2,2);
    }
    ctx.restore();
  }
  // Batch friendly effects on one grid. Hostile shots, pickups and
  // damage labels keep their native resolution and warning outlines.
  includeAttackEffects();
  combatPixels.draw(ctx,W,H,drawPlayerAttacks);
  // Portal mouths and lances already use a nearest-sampled pixel strip.
  // Preserve its fine bevels and avoid copying the span between distant gates.
  for(const fx of skillFx){
    if(fx.type==='aetherTwinBeam')drawPortalBeam(ctx,abilitySprites.get('nova')?.rifts,fx,combatVisuals.reduced,player?.ascension);
  }
  if(enemyShots.length){
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    for(const b of enemyShots){
      if(b.life<=0)continue;
      if(b.x<-24||b.y<-24||b.x>W+24||b.y>H+24)continue;
      drawHostileShot(ctx,b,combatVisuals);
      if(incomingShot(b,player)){
        // Brackets hug the dangerous head, never the decorative wake.
        const r=Math.ceil(b.r)+3,x=Math.round(b.x),y=Math.round(b.y);
        for(const side of [-1,1]){
          ctx.fillStyle='#210c24';
          ctx.fillRect(x-3,y+side*r-2,6,4);
          ctx.fillRect(x+side*r-2,y-3,4,6);
          ctx.fillStyle='#ffdb9a';
          ctx.fillRect(x-2,y+side*r-1,4,2);
          ctx.fillRect(x+side*r-1,y-2,2,4);
        }
      }
    }
    ctx.restore();
  }
}


function drawNatureBeam(ctx,fx){
  const {x,y,tx,ty}=fx;
  const fade=Math.max(0,fx.life/fx.max);
  if(!combatVisuals.beam(ctx,'nature',x,y,tx,ty,fade,fx.type!=='natureVine')){
    ctx.save();
    ctx.strokeStyle=fx.color;
    ctx.globalAlpha=fade;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(tx,ty);
    ctx.stroke();
    ctx.restore();
  }
  combatVisuals.streak(ctx,'nature',x,y,tx,ty,fade);
  finishVine(ctx,fx,player,fade);
}

// A short afterimage follows each real hull into the entrance. Collision and
// targeting switch to the exit immediately, even with reduced motion enabled.
function drawSirenTransit(ctx,f){
  if(reducedMotion.matches||f.life<=f.max*.5)return;
  const strip=fleetArt.ships.get(f.hull);
  if(!strip||spriteLost(strip))return;
  const u=1-(2*f.life/f.max-1)**2;
  const dx=f.originX-f.x,dy=f.originY-f.y,angle=Math.atan2(dy,dx);
  const frame=frameNumber(combatVisuals.time,10,false,8);
  ctx.save();
  ctx.globalAlpha=.78*(1-u);
  ctx.translate(f.x+dx*u,f.y+dy*u);
  ctx.rotate(angle);
  ctx.scale(1+u,1-.92*u);
  ctx.rotate(-angle);
  ctx.imageSmoothingEnabled=false;
  drawFrame(ctx,strip,frame,-f.size/2,-f.size/2,f.size);
  ctx.restore();
}

function drawSkillEffects(ctx){
  for(const fx of skillFx){
    if(fx.type==='hostileImpact'){drawHostileImpact(ctx,fx,combatVisuals);continue;}
    if(fx.type==='companionSirenTransit'){drawSirenTransit(ctx,fx);continue;}
    if(fx.type==='companionSirenRift'){drawDash(ctx,'siren',fx,combatVisuals);continue;}
    if(fx.corvus){drawCorvusEffect(ctx,fx,reducedMotion.matches,player?.ascension);continue;}
    if(fx.ascended){drawAscendedField(ctx,fx);continue;}
    if(fx.type==='dashEffect'){drawDashEffect(ctx,fx,reducedMotion.matches);continue;}
    if(fx.type==='lightLance'){drawPrismFlight(ctx,fx,combatVisuals,fx.followCore?player:fx);continue;}
    if(fx.type==='natureRay'||fx.type==='natureVine'){
      drawNatureBeam(ctx,fx);
    }else if(fx.type==='vineLeaf'){
      ctx.save();
      ctx.globalAlpha=Math.min(1,fx.life/fx.max);
      ctx.translate(fx.x,fx.y);
      ctx.rotate(performance.now()*.006);
      ctx.fillStyle='#70e58a';
      ctx.shadowColor='#70e58a';
      ctx.shadowBlur=7;
      ctx.beginPath();
      ctx.ellipse(0,0,3,7,.6,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }else if(fx.type==='natureHeal'||fx.type==='aetherShockwave'){
      const u=1-fx.life/fx.max;
      ctx.save();
      ctx.strokeStyle=fx.color;
      ctx.globalAlpha=(1-u)*(reducedMotion.matches ? .35 : .85);
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,fx.radius*(reducedMotion.matches?1:.4+u*.75),0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }else if(fx.type==='eventideHealPulse'){
      const p=1-fx.life/fx.max,r=(fx.radius||28)+p*34;
      ctx.save();
      ctx.globalAlpha=Math.max(0,1-p)*.8;
      ctx.strokeStyle='#fff7cf';
      ctx.shadowColor='#fff0a6';
      ctx.shadowBlur=18;
      ctx.lineWidth=2.5*(1-p)+.7;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,r,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=Math.max(0,1-p)*.28;
      ctx.fillStyle='#f5eba6';
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,player?.r||8)+p*12,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }else if(fx.type==='autoProjectileFade'){
      const angle=fx.angle||0;
      if(combatVisuals.drawShot(ctx,core?.id,fx.x,fx.y,Math.cos(angle),Math.sin(angle),30,fx.life/fx.max))continue;
      ctx.save();
      const p=1-fx.life/fx.max;
      ctx.translate(fx.x,fx.y);
      ctx.rotate(fx.angle||0);
      ctx.globalAlpha=Math.max(0,1-p);
      ctx.strokeStyle=fx.color||'#8cecff';
      ctx.shadowColor=fx.color||'#8cecff';
      ctx.shadowBlur=10;
      ctx.lineWidth=1.8*(1-p);
      ctx.beginPath();
      ctx.moveTo(-7,-4);
      ctx.lineTo(2,0);
      ctx.lineTo(-7,4);
      ctx.moveTo(-3,-6);
      ctx.lineTo(5,0);
      ctx.lineTo(-3,6);
      ctx.stroke();
      ctx.restore();
    }else if(fx.type==='autoAttackImpact'&&!coreMedia.effects){
      ctx.save();
      const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=1-p,r=(fx.radius||14)*(.35+p*.9);
      ctx.globalAlpha=fade*.9;
      ctx.strokeStyle=fx.color||'#8cecff';
      ctx.shadowColor=fx.color||'#8cecff';
      ctx.shadowBlur=12;
      ctx.lineWidth=2.2*fade;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,r,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=fade*.75;
      for(let n=0;n<6;n++){
        const a=n*Math.PI/3+p*.5;
        ctx.beginPath();
        ctx.moveTo(fx.x+Math.cos(a)*r*.45,fx.y+Math.sin(a)*r*.45);
        ctx.lineTo(fx.x+Math.cos(a)*(r+5),fx.y+Math.sin(a)*(r+5));
        ctx.stroke();
      }
      ctx.restore();
    }else if(fx.type==='vengeanceCrescentImpact'){
      drawCrimsonImpact(ctx,fx,combatVisuals);
    }else if(fx.type==='prismDetonation'){
      ctx.save();
      const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);
      ctx.globalAlpha=1-p;
      ctx.strokeStyle=fx.color||'#899aff';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,(fx.radius||82)*p,0,Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle='#69eaff';
      ctx.lineWidth=1;
      for(const target of (fx.targets||[]).slice(0,6)){
        ctx.beginPath();
        ctx.moveTo(fx.x,fx.y);
        ctx.lineTo(target.x,target.y);
        ctx.stroke();
        ctx.fillStyle='#ffe66d';
        ctx.beginPath();
        ctx.moveTo(target.x,target.y-3);
        ctx.lineTo(target.x+3,target.y);
        ctx.lineTo(target.x,target.y+3);
        ctx.lineTo(target.x-3,target.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }else if(fx.type==='pulseReactor'){
      ctx.save();
      const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);
      ctx.globalAlpha=.85*(1-progress);
      ctx.strokeStyle=fx.color||'#72f6ff';
      ctx.shadowColor=fx.color||'#72f6ff';
      ctx.shadowBlur=18;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.45*(1-progress);
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(1,(fx.radius||90)*progress*.76),0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.07*(1-progress);
      ctx.fillStyle=fx.color||'#72f6ff';
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }else if(fx.type==='flashLinkPulse'){
      ctx.save();
      ctx.globalAlpha=.9;
      ctx.strokeStyle='#ffe875';
      ctx.shadowColor='#ffe875';
      ctx.shadowBlur=12;
      ctx.lineWidth=1.5;
      for(const e of enemies){
        if(e.hp>0&&e.flashLinkedUntil>0){ctx.beginPath();ctx.arc(e.x,e.y,e.r+6+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}
      }
      ctx.restore();
    }else if(fx.type==='frostEmergencyWard'){
      drawFrostWard(ctx,fx,player,combatVisuals);
    }else if(fx.type==='glacialDetonation'||fx.type==='frostEmpoweredBurst'||fx.type==='frostPulse'){
      drawIceBurst(ctx,fx,combatVisuals);
    }else if(fx.type==='prismDetonation'){
      ctx.save();
      const progress=1-Math.max(0,fx.life/fx.max),fade=Math.max(0,fx.life/fx.max);
      ctx.globalCompositeOperation='source-over';
      ctx.strokeStyle='#69eaff';
      ctx.lineWidth=1;
      for(const dest of (fx.targets||[]).slice(0,6)){ctx.globalAlpha=.42*fade;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();}
      const crystalColors=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];
      for(let i=0;i<3;i++){
        const a=progress*1.8+i*Math.PI*2/3,r=fx.radius*(.2+.48*progress),cx=fx.x+Math.cos(a)*r,cy=fx.y+Math.sin(a)*r,size=4+Math.sin(progress*Math.PI)*2;
        ctx.save();
        ctx.translate(cx,cy);
        ctx.rotate(a+Math.PI/4);
        ctx.globalAlpha=.9*fade;
        ctx.fillStyle=crystalColors[i];
        ctx.beginPath();
        ctx.moveTo(0,-size*1.8);
        ctx.lineTo(size*.72,-size*.25);
        ctx.lineTo(size*.48,size*1.25);
        ctx.lineTo(0,size*1.65);
        ctx.lineTo(-size*.48,size*1.25);
        ctx.lineTo(-size*.72,-size*.25);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha=.9*fade;
        ctx.strokeStyle='#f7ffff';
        ctx.lineWidth=.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0,-size*1.8);
        ctx.lineTo(0,size*1.65);
        ctx.lineTo(size*.72,-size*.25);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }else if(fx.type==='prismDetonationHit'){
      ctx.save();
      const progress=1-Math.max(0,fx.life/fx.max);
      ctx.globalAlpha=Math.max(0,fx.life/fx.max);
      ctx.strokeStyle='#69eaff';
      ctx.shadowBlur=0;
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(fx.x-5,fx.y);
      ctx.lineTo(fx.x+5,fx.y);
      ctx.moveTo(fx.x,fx.y-5);
      ctx.lineTo(fx.x,fx.y+5);
      ctx.stroke();
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3+progress*2,r=5+progress*5;
        ctx.save();
        ctx.translate(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);
        ctx.rotate(a);
        ctx.fillStyle=['#ff9b45','#69eaff','#75f0a5'][i];
        ctx.globalAlpha=Math.max(0,fx.life/fx.max);
        ctx.beginPath();
        ctx.moveTo(0,-3.5);
        ctx.lineTo(2,0);
        ctx.lineTo(0,3.5);
        ctx.lineTo(-2,0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }
  for(const fx of ultFx){
    const center=fx.followCore?player:fx;
    const k=Math.max(0,Math.min(1,1-(fx.life/Math.max(.001,fx.max)))),fade=Math.max(0,Math.min(1,fx.life/Math.max(.001,fx.max)));
    const radius=Math.max(0,Number.isFinite(fx.maxR)?fx.maxR*k:(Number.isFinite(fx.r)?fx.r*k:0));
    ctx.save();
    ctx.globalAlpha=fade;
    ctx.strokeStyle=fx.color||'#ff9ed8';
    ctx.shadowColor=fx.color||'#ff9ed8';
    ctx.shadowBlur=fx.type==='shockwave'?18:0;
    ctx.lineWidth=fx.type==='shockwave'?Math.max(1,5*(1-k)):4;
    ctx.beginPath();
    ctx.arc(center.x,center.y,radius,0,Math.PI*2);
    ctx.stroke();
    ctx.lineWidth=fx.type==='shockwave'?1.5:1;
    ctx.beginPath();
    ctx.arc(center.x,center.y,Math.max(0,radius*.72),0,Math.PI*2);
    ctx.stroke();
    ctx.restore()
  }
}

function drawCombatEffects(){
  drawParticleBatches(ctx,particles,W,H);
  drawDamageLabels(ctx,damageTexts,W,H,c.width/W,saveData.hud.simple);
  ctx.globalAlpha=1;
}


function locatePilot(ctx){
  ctx.translate(player.x,player.y);
  if(state==='portalTransition'&&portalTransition){
    const flight=Math.max(0,Math.min(1,portalTransition.elapsed/portalTransition.travelDuration)),ease=flight*flight*(3-2*flight),scale=1-.86*ease;
    ctx.scale(scale,scale);
  }
}

function drawPilotWard(ctx,visualRadius){
  if((player.lightField||0)>0){
    ctx.save();
    const rank=player.lightField,rad=82+rank*20,t=combatVisuals.reduced?0:combatVisuals.time*1.5;
    ctx.globalAlpha=.12+Math.sin(t*2)*.025;
    ctx.fillStyle='#fff0a8';
    ctx.beginPath();
    ctx.arc(player.x,player.y,rad,0,Math.PI*2);
    ctx.fill();
    ctx.globalAlpha=.5;
    ctx.strokeStyle='#fff4c2';
    ctx.lineWidth=1.2;
    ctx.setLineDash([3,7]);
    ctx.lineDashOffset=-t*12;
    ctx.beginPath();
    ctx.arc(player.x,player.y,rad,0,Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    for(let i=0;i<8+rank*3;i++){
      const a=t*(.35+(i%3)*.1)+i*Math.PI*2/(8+rank*3),rr=rad*(.72+.2*Math.sin(t+i));
      ctx.globalAlpha=.35+.35*Math.sin(t*2+i);
      ctx.fillStyle='#fff9df';
      ctx.beginPath();
      ctx.arc(player.x+Math.cos(a)*rr,player.y+Math.sin(a)*rr,1+(i%2)*.4,0,Math.PI*2);
      ctx.fill()
    }
    ctx.restore();
  }
  locatePilot(ctx);
  if(core?.id==='vengeance')drawBloodGuard(ctx,player,combatVisuals,visualRadius);
  else if(currentShieldHp()>0&&core?.id!=='remielle'){
    ctx.save();
    ctx.globalAlpha=combatVisuals.reduced||core?.id==='nova' ? .3 : .3+.12*Math.sin(performance.now()*.009);
    ctx.strokeStyle='#8cecff';
    ctx.fillStyle='rgba(140,236,255,.08)';
    ctx.shadowColor='#72dfff';
    ctx.shadowBlur=9;
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.arc(0,0,player.r+12,0,Math.PI*2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawPilot(){
  const tier=evolutionTier(core?.id,player);
  const orbSize=(core?.id==='ember'||core?.id==='remielle'?10:core?.id==='frost'||core?.id==='nova'?6:7)+tier*1.25;
  // Aether's milestones and Ember's Solar Flare change the artwork
  // and bar clearance without changing the collision radius.
  let bodyRadius=core?.id==='nova'?20*aetherScale(tier):orbSize+8;
  if(core?.id==='ember'&&!combatVisuals.reduced){
    if(ultimateCinematic){
      const charge=1-ultimateCinematic.timer/ultimateCinematic.duration;
      bodyRadius+=35*Math.sin(charge*Math.PI*.5)**2;
    }else if(combatVisuals.ultimateCast){
      const elapsed=combatVisuals.time-combatVisuals.ultimateCast.start;
      bodyRadius+=27*Math.max(0,1-elapsed/.18)**2;
    }
  }
  const aether=core?.id==='nova'&&state==='playing';
  const sun=aether&&skillFx.find(f=>f.type==='aetherBlackSun'&&f.life>0);
  const stasis=aether&&skillFx.some(f=>f.life>0&&f.type==='aetherStasis'&&f.phase==='stasis');
  const enlarged=aether&&(ultimateCinematic||sun||stasis);
  const visualRadius=sun?drawSunFace(ctx,abilitySprites.get('nova'),sun,combatVisuals,player)+22:
  aether&&ultimateCinematic?70:stasis?32:bodyRadius*CORE_ART_SCALE*(tier&&core?.id!=='nova'?1.3:1);
  const playerArt=coreArtForTier(coreMedia,core?.id,tier);
  const playerSprite=combatStrip(playerArt,bodyRadius*2*CORE_ART_SCALE*c.width/W,combatVisuals);
  if(!playerSprite&&player&&core?.id==='elemental'&&state==='playing'){
    const t=performance.now()*.001;
    ctx.save();
    ctx.translate(player.x,player.y);
    ctx.scale(CORE_ART_SCALE,CORE_ART_SCALE);
    ctx.globalAlpha=.8;
    const prismColors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];
    for(let i=0;i<4;i++){
      const a=t*.65+i*Math.PI/2,r=player.r+7;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(r,0);
      ctx.rotate(Math.PI/4);
      ctx.fillStyle=prismColors[i];
      ctx.fillRect(-2,-2,4,4);
      ctx.restore();
    }
    ctx.strokeStyle='#ffb9ed';
    ctx.globalAlpha=.45;
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.arc(0,0,player.r+4,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
  if(player&&core){
    if(saveData.showSignatureOrbit===true)signatures.orbit(ctx,player,core.id,drawIcon,tier,enlarged?visualRadius:0);
    if(state==='playing'){
      const manual=saveData.attackMode==='lmb';
      const pointer=manual?movement.cursor:null;
      if(!sun&&(!manual||pointer))drawPrimaryTargetIndicator(getPrimaryAttackTarget(pointer));
    }
  }
  if(player){
    const target=portals.length?null:saveData.attackMode==='lmb'?movement.cursor:nearestTarget(['nature','flash','remielle','nova','elemental'].includes(core?.id)?CORE_TARGET_RANGE:Infinity);
    let aim=target?Math.atan2(target.y-player.y,target.x-player.x):Math.atan2(movement.headingY,movement.headingX),pulse=.5+.5*Math.sin(performance.now()*.009);
    const hpRatio=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))),shieldNow=currentShieldHp(),shieldRatio=Math.max(0,Math.min(1,shieldNow/Math.max(1,core?.id==='vengeance'?player.maxHp*1.5:(player.skillShieldMax||player.maxHp))));
    if(player.lightField>0||core?.id==='vengeance'||shieldNow>0&&core?.id!=='remielle'){
      const extent=player.lightField>0?100+player.lightField*20:96;
      combatPixels.include(player.x,player.y,extent);
      combatPixels.draw(ctx,W,H,drawPilotWard,visualRadius);
    }
    ctx.save();
    locatePilot(ctx);
    // This transform ends before the health bars, dash charges and portal UI.
    ctx.scale(CORE_ART_SCALE,CORE_ART_SCALE);
    if(!playerSprite&&core?.id!=='nova'){
      ctx.strokeStyle=core?.color||'#72f6ff';
      ctx.lineWidth=1;
      ctx.globalAlpha*=.45+pulse*.35;
      ctx.beginPath();
      ctx.arc(0,0,player.r+4+pulse*2,0,Math.PI*2);
      ctx.stroke();
    }
    // Keep Corvus visible while the rift opens at takeoff.
    const riftDash=core?.id==='corvus'&&dash>0;
    ctx.globalAlpha=!riftDash&&!portals.length&&player.inv>0&&Math.floor(performance.now()/75)%2===0?.4:1;
    if(!playerSprite&&core?.id==='frost'){
      ctx.strokeStyle='#8cecff';
      ctx.globalAlpha=.8;
      for(let i=0;i<4;i++){
        let a=performance.now()*.001+i*Math.PI/2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*11,Math.sin(a)*11);
        ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);
        ctx.stroke()
      }
      ctx.globalAlpha=1;
    }
    // Ensure Frost and Nature have a solid, colored core beneath their detail effects.
    if(!playerSprite&&(core?.id==='frost'||core?.id==='nature')){
      const frost=core.id==='frost';
      const fill=ctx.createRadialGradient(-orbSize*.28,-orbSize*.32,orbSize*.08,0,0,orbSize*1.08);
      if(frost){
        fill.addColorStop(0,'#ffffff');
        fill.addColorStop(.28,'#e5fdff');
        fill.addColorStop(.58,'#8deaff');
        fill.addColorStop(.82,'#42b9e2');
        fill.addColorStop(1,'#145b91');
      }
      else{
        fill.addColorStop(0,'#e7ffd9');
        fill.addColorStop(.38,'#8bed9a');
        fill.addColorStop(.78,'#35b866');
        fill.addColorStop(1,'#176c48');
      }
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=1;
      ctx.shadowBlur=0;
      ctx.fillStyle=fill;
      ctx.beginPath();
      ctx.arc(0,0,orbSize,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle=frost?'#d7fbff':'#baffad';
      ctx.lineWidth=1.15;
      ctx.stroke();
      ctx.restore();
    }
    // Keep the portrait upright as aim changes. Preserve the surrounding
    // evolution, shield and ability effects and the original collision radius.
    const useSprite=playerSprite;
    // Stasis and Black Sun enlarge the pilot's own horizon. Do not put
    // another full-size sprite inside the dark center.
    if(core?.id==='flash'){
      const halo=bodyRadius*3.6;
      combatVisuals.glow(ctx,'flash',0,0,halo,halo,combatVisuals.reduced ? .33 : .32+.07*Math.sin(combatVisuals.time*6));
    }
    if(!enlarged)drawCrest(ctx,core?.id,tier,bodyRadius,combatVisuals.reduced?0:combatVisuals.time);
    if(core?.id==='corvus')drawCorvusPose(ctx,player,tier,bodyRadius,combatVisuals.reduced?0:combatVisuals.time);
    if(useSprite&&!enlarged)combatVisuals.drawBody(ctx,playerSprite,core,bodyRadius,dash>0&&!riftDash);
    ctx.rotate(aim);
    if(!useSprite&&core?.id==='elemental'){
      const grad=ctx.createLinearGradient(-orbSize,-orbSize,orbSize,orbSize);
      ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>grad.addColorStop(i/(ELEMENTAL_CORE_ELEMENTS.length-1),prism.color));
      ctx.fillStyle=grad;
      ctx.shadowColor=core.color;
      ctx.shadowBlur=14;
      ctx.beginPath();
      ctx.moveTo(0,-orbSize-2);
      ctx.lineTo(orbSize*.92,orbSize*.72);
      ctx.lineTo(-orbSize*.92,orbSize*.72);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur=0;
      ctx.globalAlpha=.8;
      ctx.fillStyle='#ffffff';
      ctx.beginPath();
      ctx.arc(0,0,1.4,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=1;
    }else if(core?.id==='remielle'){
      const t=performance.now()*.001;
      const evo=Math.max(0,player.evoTier||0),starCount=Math.min(12,2+evo*2),starSize=2.2+Math.min(4,evo*.45),shard=orbSize*(1+Math.min(1.1,evo*.09));
      if(!useSprite){
        ctx.save();
        ctx.rotate(t*.32);
        ctx.shadowColor=core.color;
        ctx.shadowBlur=18;
        ctx.fillStyle='#fff0fb';
        ctx.strokeStyle=core.color;
        ctx.lineWidth=1;
        ctx.beginPath();
        ctx.moveTo(0,-shard*1.25);
        ctx.lineTo(shard*.42,-shard*.24);
        ctx.lineTo(shard,0);
        ctx.lineTo(shard*.28,shard*.25);
        ctx.lineTo(0,shard*1.05);
        ctx.lineTo(-shard*.3,shard*.28);
        ctx.lineTo(-shard,0);
        ctx.lineTo(-shard*.35,-shard*.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for(let si=0;si<starCount;si++){
        const a=t*(1.05+si%3*.22)+si*Math.PI*2/starCount;
        const orbit=orbSize*(1.75+((si%2)*.5)+evo*.08);
        const sx=Math.cos(a)*orbit,sy=Math.sin(a)*orbit*.78;
        const pulse=.75+.25*Math.sin(t*5+si);
        ctx.save();
        ctx.translate(sx,sy);
        ctx.rotate(-a+t*.4);
        ctx.globalAlpha=.65+.35*pulse;
        ctx.fillStyle=si%3===0?'#fff':'#ffd8f0';
        ctx.shadowColor=core.color;
        ctx.shadowBlur=7+evo;
        ctx.beginPath();
        ctx.moveTo(0,-starSize*1.7*pulse);
        ctx.lineTo(starSize*.42,0);
        ctx.lineTo(0,starSize*1.7*pulse);
        ctx.lineTo(-starSize*.42,0);
        ctx.lineTo(0,-starSize*1.7*pulse);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-starSize*1.25*pulse,0);
        ctx.lineTo(0,-starSize*.38);
        ctx.lineTo(starSize*1.25*pulse,0);
        ctx.lineTo(0,starSize*.38);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }else if(core?.id==='ember'){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      if(!useSprite){
        const pulse=.5+.5*Math.sin(performance.now()*.004);
        const glow=ctx.createRadialGradient(0,0,orbSize*.12,0,0,orbSize*2.15);
        glow.addColorStop(0,'rgba(255,255,220,1)');
        glow.addColorStop(.22,'rgba(255,194,91,.78)');
        glow.addColorStop(.52,'rgba(255,126,43,.28)');
        glow.addColorStop(1,'rgba(255,90,24,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(0,0,orbSize*2.15,0,Math.PI*2);
        ctx.fill();
        ctx.globalAlpha=.75+pulse*.2;
        ctx.strokeStyle='#ff9c65';
        ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.arc(0,0,orbSize*(1.22+pulse*.04),0,Math.PI*2);
        ctx.stroke();
        ctx.globalAlpha=1;
        ctx.fillStyle='#ff9c65';
        ctx.beginPath();
        ctx.arc(0,0,orbSize,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle='#ffe2a0';
        ctx.beginPath();
        ctx.arc(-orbSize*.12,-orbSize*.12,orbSize*.72,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle='#fffdf0';
        ctx.beginPath();
        ctx.arc(-orbSize*.16,-orbSize*.16,orbSize*.4,0,Math.PI*2);
        ctx.fill();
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
        ctx.beginPath();
        ctx.arc(px,py,size,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.restore();
    }
    const aimStarColor=core?.id==='corvus'?'#c794ff':core?.id==='ember'?'#ffcf78':core?.id==='frost'?'#aaf3ff':core?.id==='nova'?'#f2e6a8':core?.id==='nature'?'#a7ffb4':core?.id==='elemental'?'#ffffff':core?.id==='vengeance'?'#ff9aaa':core?.id==='flash'?'#fff2a8':'#ffbde9';
    const tip=useSprite||core?.id==='nova'?bodyRadius+(tier?7:1):orbSize+5,p=.8+.2*Math.sin(performance.now()*.012);
    ctx.save();
    ctx.translate(tip,0);
    ctx.rotate(performance.now()*.003);
    ctx.globalAlpha=.85+.15*p;
    ctx.fillStyle='#fff';
    ctx.strokeStyle=aimStarColor;
    ctx.lineWidth=.8;
    ctx.shadowColor=aimStarColor;
    ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.moveTo(0,-3.8*p);
    ctx.lineTo(1.25,0);
    ctx.lineTo(0,3.8*p);
    ctx.lineTo(-1.25,0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.5,0);
    ctx.lineTo(2.5,0);
    ctx.moveTo(0,-2.5);
    ctx.lineTo(0,2.5);
    ctx.stroke();
    ctx.restore();
    ctx.shadowBlur=0;
    ctx.restore();
    if(!playerSprite&&core?.id!=='nova'){
      ctx.strokeStyle=(core?.color||'#5ce9ff')+'77';
      ctx.beginPath();
      ctx.arc(player.x,player.y,(player.r+5)*CORE_ART_SCALE,0,Math.PI*2);
      ctx.stroke();
    }
    // The companion can pass in front of a wide crest. Keep the gauges above it.
    drawCompanionCombat(ctx);
    // Compact health/shield bars float above the player; no numbers and no circular health indicator.
    const barW=34,barH=4,barX=Math.round(player.x-barW/2),barY=Math.round(player.y-Math.max(player.r+15,visualRadius+9));
    ctx.save();
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(5,8,18,.9)';
    ctx.fillRect(barX-1,barY-1,barW+2,barH+5);
    ctx.fillStyle='#283044';
    ctx.fillRect(barX,barY,barW,barH);
    ctx.fillStyle=hpRatio<.3?'#ff405f':'#ff709d';
    ctx.fillRect(barX,barY,barW*hpRatio,barH);
    ctx.fillStyle='#283044';
    ctx.fillRect(barX,barY+barH+1,barW,2);
    if(shieldNow>0){
      ctx.fillStyle='#ffffff';
      ctx.fillRect(barX,barY+barH+1,barW*shieldRatio,2);
      if(core?.id==='vengeance'){
        ctx.save();
        ctx.font='bold 7px monospace';
        ctx.textAlign='center';
        ctx.textBaseline='bottom';
        ctx.fillStyle='#ffd4dc';
        ctx.shadowColor='#ff304f';
        ctx.shadowBlur=4;
        ctx.fillText('+'+Math.ceil(shieldNow),player.x,barY-2);
        ctx.restore();
      }
    }
    ctx.restore();
    drawReadyMark(barX,barY+3,-1,readyAt.skill,'#63f6ed');
    drawReadyMark(barX+barW,barY+3,1,readyAt.ultimate,'#ffda76');
    drawDashChargeDiamonds(visualRadius,barY);
  }
  return visualRadius;
}


function drawRouteGates(){
  // Draw gates in world space over the cleared sector and behind the pilot.
  if(portals.length&&['portal','portalTransition','paused'].includes(state)){
    const fork=player.routeFork;
    drawRoutePortals(ctx,W,H,portals,portalTransition?.route||selectedPortal,player,{
      fork,
      shards,
      touch:touchFlight(),
      reduced:reducedMotion.matches,
      threat:fork?threatNames[routeTier(fork.step)]:'',
      course:movement.course,
      warp:portalTransition?portalTransition.elapsed/portalTransition.duration:0
    },reducedMotion.matches?0:combatVisuals.time,drawIcon);
  }
}

function drawForeground(visualRadius){
  if(state==='collapse'&&blackHole){
    ctx.save();
    ctx.textAlign='center';
    if(blackHole.hollowSun){drawSunCollapse(ctx,blackHole,collapseAge,W,H,reducedMotion.matches);}else if(blackHole.isObjectiveClear){
      const t=Math.max(0,Math.min(1,Number.isFinite(collapseAge)?collapseAge/1.15:0)),ease=1-Math.pow(1-t,3),pulse=Math.max(24,24+ease*Math.max(1,Number.isFinite(W)?W:1,Number.isFinite(H)?H:1)*.62);
      let accent='#72f6ff',headline='OBJECTIVE COMPLETE',subline='ROUTE STABILIZED';
      if(clearFxType==='defense'){accent='#83ffc5';headline='DEFENSE SUCCESSFUL';subline='VESSEL SECURED'}else if(clearFxType==='cargo'){accent='#ffe38a';headline='CARGO DELIVERED';subline='TRANSFER COMPLETE'}else if(clearFxType==='survival'){accent='#72f6ff';headline='SURVIVAL CONFIRMED';subline='THREAT WINDOW CLOSED'}else if(clearFxType==='horde'||clearFxType==='ambush'){accent='#fff1f7';headline='HOSTILES ELIMINATED';subline='COMBAT ZONE SECURE'}
      ctx.globalAlpha=.10+(1-t)*.16;
      ctx.fillStyle=accent;
      ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=1;
      ctx.strokeStyle=accent;
      ctx.lineWidth=2;
      for(let i=0;i<3;i++){
        ctx.globalAlpha=Math.max(.08,.72-t*.62-i*.14);
        ctx.beginPath();
        ctx.arc(W/2,H/2,Math.max(1,pulse-i*34),0,Math.PI*2);
        ctx.stroke()
      }
      ctx.globalAlpha=1;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(W/2,H/2,Math.max(8,54-t*18),-Math.PI*.8,-Math.PI*.8+Math.PI*2*t);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=5;
      ctx.beginPath();
      ctx.moveTo(W/2-15,H/2);
      ctx.lineTo(W/2-4,H/2+12);
      ctx.lineTo(W/2+20,H/2-17);
      ctx.stroke();
      ctx.fillStyle='#fff';
      ctx.font='bold 16px monospace';
      ctx.fillText(headline,W/2,36);
      ctx.fillStyle=accent;
      ctx.font='bold 10px monospace';
      ctx.fillText(subline,W/2,H-20)
    }else{
      const t=Math.max(0,Math.min(1,collapseAge/2.45)),ease=1-Math.pow(1-t,3),coreR=Math.max(1,blackHole.r||1),cx=blackHole.x,cy=blackHole.y;
      ctx.globalAlpha=.025+(1-t)*.13;
      ctx.fillStyle='#b28cff';
      ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=1;
      const flash=Math.max(0,1-t*4.5);
      if(flash>0){
        const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(8,coreR+ease*100));
        glow.addColorStop(0,`rgba(255,255,255,${flash*.9})`);
        glow.addColorStop(.16,`rgba(210,190,255,${flash*.55})`);
        glow.addColorStop(1,'rgba(150,100,255,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(cx,cy,Math.max(8,coreR+ease*100),0,Math.PI*2);
        ctx.fill()
      }
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(collapseAge*1.7);
      ctx.globalAlpha=Math.max(0,1-t*.9);
      const debrisCount=18;
      for(let i=0;i<debrisCount;i++){
        const a=i*Math.PI*2/debrisCount,travel=coreR+ease*(45+(i%5)*17),x=Math.cos(a)*travel,y=Math.sin(a)*travel*.72;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(a+collapseAge*(i%2?2:-2));
        ctx.fillStyle=['#ffffff','#d9c2ff','#9b82ff','#72f6ff'][i%4];
        ctx.shadowColor=ctx.fillStyle;
        ctx.shadowBlur=12;
        ctx.beginPath();
        ctx.moveTo(-2,-5-(i%4));
        ctx.lineTo(3,0);
        ctx.lineTo(-1,6+(i%3));
        ctx.closePath();
        ctx.fill();
        ctx.restore()
      }
      ctx.restore();
      ctx.globalAlpha=Math.max(0,1-t*1.6);
      ctx.strokeStyle='#f4eaff';
      ctx.shadowColor='#c9a7ff';
      ctx.shadowBlur=22;
      ctx.lineWidth=2.5*(1-t)+.5;
      ctx.beginPath();
      ctx.arc(cx,cy,Math.max(1,coreR+ease*115),0,Math.PI*2);
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#fff';
      ctx.font='bold 16px monospace';
      ctx.fillText('SINGULARITY COLLAPSING',W/2,36)
    }
    ctx.restore()
  }
  if(state==='start'){
    ctx.fillStyle='#fff';
    ctx.font='12px monospace';
    ctx.textAlign='center';
    ctx.fillText(state==='start'?'VOID PROTOCOL · CAMPAIGN READY':'CHOOSE A CORE TO BEGIN',W/2,H-24)
  }else if(state==='collapse'){
    ctx.fillStyle=blackHole?.isObjectiveClear?'#72f6ff':'#d8c5ff';
    ctx.font='12px monospace';
    ctx.textAlign='center';
    ctx.fillText(blackHole?.isObjectiveClear?(clearFxType==='defense'?'DEFENSE COMPLETE · ROUTE STABILIZING':clearFxType==='cargo'?'CARGO DELIVERED · ROUTE STABILIZING':clearFxType==='survival'?'SURVIVAL COMPLETE · ROUTE STABILIZING':(clearFxType==='horde'||clearFxType==='ambush')?'HOSTILES ELIMINATED · ROUTE STABILIZING':'OBJECTIVE COMPLETE · ROUTE STABILIZING'):'SINGULARITY DESTROYED · STABILIZING WORMHOLES…',W/2,H-20)
  }else if(state==='portal'){/* Portal guidance is already shown in the notification box. */}
  // Side Cannons are represented visually as small companion stars matching the selected core.
  if(player&&core&&(player.sideCannons||0)>0&&['playing','paused','portal','collapse','levelup','upgrade'].includes(state)){
    ctx.save();
    const count=Math.min(4,Math.max(2,(player.sideCannons||0)*2));
    const color=core.color||({ember:'#ff9c65',frost:'#8cecff',nova:'#fff0a6',remielle:'#fff1f7',nature:'#70e58a',flash:'#ffe875',elemental:'#899aff',vengeance:'#ff304f'}[core.id]||'#72f6ff');
    const time=performance.now()*.001;
    for(let i=0;i<count;i++){
      const a=time*1.25+i*Math.PI*2/count;
      const orbit=Math.max(player.r+11,visualRadius+5)+Math.sin(time*2+i)*1.5;
      const x=player.x+Math.cos(a)*orbit,y=player.y+Math.sin(a)*orbit;
      const size=2.8+Math.sin(time*4+i*1.7)*.45;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(time*1.8+i);
      ctx.globalAlpha=.78+Math.sin(time*3+i)*.18;
      ctx.shadowColor=color;
      ctx.shadowBlur=10;
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(0,-size*1.8);
      ctx.lineTo(size*.55,-size*.35);
      ctx.lineTo(size*1.55,0);
      ctx.lineTo(size*.45,size*.35);
      ctx.lineTo(0,size*1.8);
      ctx.lineTo(-size*.45,size*.35);
      ctx.lineTo(-size*1.55,0);
      ctx.lineTo(-size*.55,-size*.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffffff';
      ctx.globalAlpha*=.8;
      ctx.beginPath();
      ctx.arc(0,0,.8,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  // Elemental Q mini-cores persist between rooms and orbit the player while firing at nearby threats.
  if(core?.id==='elemental'&&elementalSummons.length&&player&&state==='playing')drawPrismAllies(ctx,elementalSummons,player,coreMedia.art,combatVisuals);
  // Nature's E summons sit above the attacks.
  if(core?.id==='nature'&&player&&state==='playing'){
    drawNatureSummons(ctx,natureSummonSprites,natureDrones,player,combatVisuals);
  }
  if(portalTransition){
    const t=portalTransition.elapsed/portalTransition.duration;
    ctx.save();
    ctx.fillStyle='#030916';
    ctx.globalAlpha=t**4;
    ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
  if(roomTransition){
    const fade=roomTransition.phase==='out'?Math.min(1,roomTransition.elapsed/roomTransition.fadeOut):1-Math.min(1,roomTransition.elapsed/roomTransition.fadeIn);
    if(fade>0){ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();}
  }
}


// INPUT MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

// Bind to disposable selector children. The modal itself is reused by every screen.
function setupSelectorControls(prefix){
  const modal=$('modal'), track=$(prefix+'Track');
  const stage=modal.querySelector('.gallery-body');
  let wheelDelta=0, lastStep=-Infinity;
  function step(event){
    if(modal.classList.contains('browsing') || event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
    const body=event.target.closest('.gallery-body');
    if(body&&body.scrollHeight>body.clientHeight+1)return;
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
  for(const node of [stage,track.parentElement].filter(Boolean))node.addEventListener('wheel',step,{passive:false});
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
  if(e.code==='Tab'&&keepMenuFocus(e))return;
  if(editing && e.code!=='Escape')return;
  // Back can retain focus after opening a panel. Keep paging the list from
  // there while leaving native key handling inside the scrollport alone.
  if(target&&(target===$('modal')||target.closest?.('.deck-heading'))){
    const pane=$('modal').querySelector(':scope > .deck-scroll');
    if(pane&&pane.scrollHeight>pane.clientHeight){
      const page=Math.max(1,pane.clientHeight-32);
      const delta={PageDown:page,PageUp:-page,Home:-pane.scrollHeight,End:pane.scrollHeight,ArrowDown:40,ArrowUp:-40}[e.code];
      if(delta){e.preventDefault();pane.scrollTop+=delta;return;}
    }
  }
  if(/^[1-3]$/.test(e.key)&&!$('overlay').matches('.hidden,.closing')){
    const choice=$('modal').querySelector('[aria-keyshortcuts="'+e.key+'"]');
    if(choice){
      e.preventDefault();
      if(!e.repeat)choice.click();
      return;
    }
  }
  if(state==='portalTransition'||state==='roomTransition'||state==='worldloading')return;

  if(state==='playing'&&e.code==='Escape'&&hud.radar.classList.contains('expanded')){
    e.preventDefault();
    setRadarExpanded(false);
    return;
  }
  if(e.code==='Escape'&&!hud.combatStatsPanel.hidden){
    e.preventDefault();
    setCombatStatsOpen(false);
    return;
  }
  if(e.code==='Escape'){
    const back=document.querySelector('#modal .cancel-action, #trainingBack, #survivalBack, #buildBack, #manualBack, #hudBack, #settingsBack, #patchNotesBack, #creditsBack, #coreUpgradeBack, #voidWeaponInventoryBack, #companionInventoryBack, #coreDetailsBack, #coreHoloBack, #worldHoloBack, .unified-codex-back');
    if(back && !$('overlay').classList.contains('hidden') && !$('overlay').classList.contains('closing')){
      e.preventDefault();
      if(!e.repeat)back.click();
      return;
    }
  }
  if(state==='weapon-inventory'||state==='companion-inventory'){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      const next=e.key==='ArrowRight';
      if($('modal').classList.contains('browsing')){
        const tile=target?.closest?.('.gallery-tile')||$('equipmentTrack').querySelector('.active');
        (next?tile.nextElementSibling:tile.previousElementSibling)?.focus();
      }else{
        $(next?'equipmentNext':'equipmentPrev')?.click();
        if(target?.matches('.gallery-tile'))$('equipmentTrack').querySelector('.active')?.focus({preventScroll:true});
      }
    }
    return;
  }
  if(state==='worldselect'||state==='coreselect'){
    const prefix=state==='worldselect'?'worldHolo':'coreHolo';
    if(!$(prefix+'Deploy'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      $(prefix+(e.key==='ArrowRight'?'Next':'Prev')).click();
      if(target?.matches('[data-holo-core],[data-holo-world]'))$(prefix+'Track').querySelector('.active')?.focus({preventScroll:true});
    }else if(e.key==='Enter'&&!target?.closest('button')&&!e.repeat){
      e.preventDefault();
      $(prefix+'Deploy').click();
    }
    return;
  }
  if(!['playing','portal','station','paused','collapse','levelup','upgrade','evolution'].includes(state))return;
  if(e.code==='Escape'||e.code==='KeyP'){
    e.preventDefault();
    if(!e.repeat)pauseGame();
    return;
  }
  if(state==='station'){
    if(!movementKey(e.code)&&!['KeyE','Enter','KeyQ','KeyR'].includes(e.code))return;
    if(e.code==='Enter'&&target?.closest('button'))return;
    e.preventDefault();
    if(e.repeat)return;
    station.hover=null;
    if(movementKey(e.code))movement.key(e.code,true);
    else if(e.code==='KeyQ'||e.code==='KeyR')cycleStation(e.code==='KeyQ'?-1:1);
    else interactStation(nearDock(station));
    return;
  }
  if(state==='portal'){
    if(movementKey(e.code)){
      e.preventDefault();
      if(!e.repeat){hoveredPortal=null;movement.key(e.code,true);}
    }
    return;
  }
  if(e.code==='KeyE'&&state==='paused'&&!e.repeat){useCoreSkill();return;}
  if(state!=='playing')return;
  if(survival&&(e.code==='KeyR'||/^[1-3]$/.test(e.key))&&canTrade(survival.event,player,ultimateCinematic)){
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyR')rerollSurvivalMarket();
    else buySurvivalItem(Number(e.key)-1);
    return;
  }
  if(movementKey(e.code)){
    e.preventDefault();
    if(!e.repeat)movement.key(e.code,true);
    return;
  }
  if(e.code==='KeyM'){
    e.preventDefault();
    if(!e.repeat)toggleRadar();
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

function keepMenuFocus(e){
  if($('overlay').matches('.hidden,.closing')||$('storyDialog').open)return false;
  const modal=$('modal');
  const controls=Array.from(modal.querySelectorAll('button:enabled,input:enabled,summary,video[controls],[tabindex="0"],a[href]'))
  .filter(node=>node.getClientRects().length);
  if(!controls.length)return false;
  const first=controls[0],last=controls[controls.length-1];
  if(!controls.includes(e.target)||e.target===(e.shiftKey?first:last)){
    e.preventDefault();
    (e.shiftKey?last:first).focus();
  }
  return true;
}

// The fixed row is outside the scrollport, so forward wheel gestures over it.
function scrollFromHeading(e){
  if(e.ctrlKey||!e.deltaY||!e.target.closest('.deck-heading'))return;
  const pane=$('modal').querySelector(':scope > .deck-scroll');
  if(!pane)return;
  const unit=e.deltaMode===2?pane.clientHeight:e.deltaMode===1?16:1;
  pane.scrollTop+=e.deltaY*unit;
}

// The pad is in screen space. Capture one thumb even when it leaves the
// circle. A second pointer is free to fire, dash or trigger an ability.
function parkFlightStick(id){
  const pad=hud.flightStick;
  pad.classList.remove('steering');
  pad.querySelector('.stick-thumb').style.transform='';
  if(pad.hasPointerCapture(id))pad.releasePointerCapture(id);
}

function setupFlightStick(){
  const pad=hud.flightStick,thumb=pad.querySelector('.stick-thumb');
  let cx,cy,radius;
  function steer(e){
    const x=(e.clientX-cx)/radius,y=(e.clientY-cy)/radius;
    if(!movement.stickAt(e.pointerId,x,y))return false;
    // The thumb is one third of the pad, so it can move one thumb width.
    const k=100/Math.max(1,Math.hypot(x,y));
    thumb.style.transform='translate('+x*k+'%,'+y*k+'%)';
    return true;
  }
  pad.addEventListener('pointerdown',e=>{
    if(pad.hidden||e.button!==0||movement.stickId!==null)return;
    const rect=pad.getBoundingClientRect();
    if(!rect.width)return;
    e.preventDefault();
    cx=rect.left+rect.width/2;
    cy=rect.top+rect.height/2;
    radius=rect.width/3;
    if(!steer(e))return;
    hoveredPortal=null;
    if(station)station.hover=null;
    pad.setPointerCapture(e.pointerId);
    pad.classList.add('steering');
  });
  pad.addEventListener('pointermove',e=>{
    if(movement.stickId===e.pointerId)steer(e);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    pad.addEventListener(event,e=>movement.releaseStick(e.pointerId));
  }
  pad.addEventListener('contextmenu',e=>e.preventDefault());
}

// A second finger need not generate a browser click. Trigger touch actions
// on contact, then ignore the matching click while retaining keyboard input.
function bindFlightAction(button,action){
  let touch=false;
  button.addEventListener('pointerdown',e=>{
    touch=e.pointerType==='touch';
    if(!touch||button.disabled)return;
    e.preventDefault();
    action();
  });
  button.onclick=e=>{
    if(touch&&(e.pointerType==='touch'||e.detail>0))return;
    action();
  };
}

function setupInputHandlers(){
  setupFlightStick();
  // A mouse click must not make the next Space reactivate the HUD button.
  // Keyboard navigation keeps focus for native Enter and Space activation.
  c.parentElement.addEventListener('click',e=>{
    if(state==='playing'&&e.detail>0&&!touchFlight()&&
      e.target.closest('.ability-key,#radarToggle,#combatStatsToggle,#closeStats')){
      c.focus({preventScroll:true});
    }
  });
  // The shell stays mounted, but its children change with each screen.
  const modal=$('modal');
  modal.addEventListener('wheel',scrollFromHeading,{passive:true});
  let previous='';
  new MutationObserver(()=>{
    const heading=modal.querySelector('h2');
    if(!heading||$('overlay').matches('.hidden,.closing')){
      dismissTooltips();
      return;
    }
    if(state==='voidweapon-codex')mountWeaponDemos(modal);
    heading.id='menuHeading';
    modal.setAttribute('aria-labelledby',heading.id);
    const page=modal.className+'|'+heading.textContent;
    if(page!==previous){
      dismissTooltips();
      modal.scrollTop=0;
    }
    previous=page;
    if(!modal.contains(document.activeElement)&&!$('storyDialog').open)modal.focus({preventScroll:true});
  }).observe(modal,{childList:true});
  function point(e){
    const r=c.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  }
  function portalAt(e){
    const {x,y}=point(e);
    return portals.find(p=>routeHit(p,x,y));
  }
  function steerTo(e){
    const {x,y}=point(e);
    movement.course={x,y,gate:portalAt(e),id:e.pointerId};
  }
  // A touch gesture can unlock audio on release. Keyboard and mouse can
  // start immediately, including when the player only enabled effects.
  document.addEventListener('pointerdown',audio.activate,true);
  document.addEventListener('pointerup',audio.activate,true);
  document.addEventListener('keydown',audio.activate,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      movement.clear();
      if(survival&&state==='playing')pauseGame();
    }
    audio.update();
  });
  c.style.touchAction='none';
  c.addEventListener('pointermove',e=>{
    if(state==='station'){
      const pt=point(e);
      station.hover=stationDockAt(station,pt);
      if(movement.course?.id===e.pointerId&&e.buttons)aimStation(pt,e.pointerId,false);
    }else if(state==='portal'){
      hoveredPortal=portalAt(e);
      if(movement.course?.id===e.pointerId&&e.buttons)steerTo(e);
    }else if(state==='playing'&&saveData.attackMode==='lmb'&&(e.pointerType==='mouse'||movement.fire?.id===e.pointerId)){
      const {x,y}=point(e);
      if(!(e.buttons&1))movement.releaseFire(e.pointerId);
      movement.aimAt(e.pointerId,x,y);
    }else if(state==='playing'&&movement.touch?.id===e.pointerId){
      const {x,y}=point(e);
      movement.touchAt(e.pointerId,x,y,player);
    }
  });
  c.addEventListener('pointerleave',e=>{
    hoveredPortal=null;
    if(state==='station')station.hover=null;
    if(e.pointerType==='mouse')movement.cursor=null;
  });
  c.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    c.focus({preventScroll:true});
    if(state==='station'){
      movement.clear();
      station.hover=null;
      aimStation(point(e),e.pointerId,true);
      c.setPointerCapture(e.pointerId);
    }else if(state==='portal'){
      movement.clear();
      steerTo(e);
      c.setPointerCapture(e.pointerId);
    }else if(state==='playing'&&player&&saveData.attackMode==='lmb'){
      if(movement.fire?.held||ultimateCinematic||player.roomEntry||!trainingAction('attack')||blackSunActive())return;
      const {x,y}=point(e);
      movement.pressFire(e.pointerId,x,y);
      c.setPointerCapture(e.pointerId);
    }else if(state==='playing'&&player&&movement.stickId===null&&['touch','pen'].includes(e.pointerType)){
      const {x,y}=point(e);
      movement.touchAt(e.pointerId,x,y,player);
      c.setPointerCapture(e.pointerId);
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    c.addEventListener(event,e=>{
      if(movement.course?.id===e.pointerId){
        if(event==='pointerup')movement.course.id=null;
        else movement.course=null;
      }
      movement.releaseTouch(e.pointerId);
      if(e.pointerType==='mouse'&&(event==='pointercancel'||(event==='lostpointercapture'&&movement.fire?.held))){
        movement.cursor=null;
      }
      if(e.pointerType!=='mouse'&&movement.fire?.id===e.pointerId)movement.cursor=null;
      movement.releaseFire(e.pointerId,event!=='pointerup');
    });
  }
  window.addEventListener('keydown',handleGameKey);
  window.addEventListener('keyup',e=>movement.key(e.code,false));
  window.addEventListener('blur',()=>movement.clear());
  window.addEventListener('resize',()=>{
    // Rotation changes the pad's center and any captured world targets.
    if(movement.stickId!==null||movement.touch||movement.fire?.held||movement.course?.id!=null)movement.clear();
  });
}


function setupTooltipHandlers(){
  // These two overlays live outside the modal so its scroll area cannot clip them.
  function makeTooltip(id,markup){
    const tip=document.createElement('div');
    tip.id=id;
    tip.setAttribute('role','tooltip');
    tip.innerHTML=markup;
    document.body.appendChild(tip);
    return tip;
  }
  const perkTip=makeTooltip('perkGlobalTooltip','<b></b><em></em><span></span>');
  const coreTip=makeTooltip('coreGlobalTooltip','<b></b><p></p>');
  const perkSelector='.perk-icon-item';
  const coreSelector='.core-ability-icon,.core-evo-icon,.core-exclusive-icons>span,.core-holo-mini-icon';
  let anchor=null;

  function dismiss(){
    anchor=null;
    perkTip.classList.remove('visible');
    coreTip.classList.remove('visible');
    if(portraitTier){portraitTier=0;portraitFrame=-1;}
  }

  function show(el){
    if(!el?.isConnected||$('overlay').matches('.hidden,.closing')){
      dismiss();
      return;
    }
    if(anchor!==el)dismiss();
    let tip;
    if(el.matches(perkSelector)){
      const card=el.querySelector('.perk-hover-card');
      if(!card)return;
      tip=perkTip;
      for(const tag of ['b','em','span'])tip.querySelector(tag).textContent=card.querySelector(tag)?.textContent||'';
      tip.style.setProperty('--perk-color',getComputedStyle(el).getPropertyValue('--perk-color').trim()||'#ffe38a');
    }else{
      const desc=el.dataset.tipDesc||el.querySelector('.core-hover-tip p')?.textContent||el.getAttribute('title')||el.getAttribute('aria-label');
      if(!desc)return;
      tip=coreTip;
      tip.querySelector('b').textContent=el.dataset.tipTitle||el.querySelector('.core-hover-tip b')?.textContent||el.getAttribute('title')||el.querySelector('small')?.textContent||'Details';
      tip.querySelector('p').textContent=desc;
      if(state==='coreselect'){portraitTier=Number(el.dataset.tier)||0;portraitFrame=-1;}
    }
    anchor=el;
    tip.classList.add('visible');
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.getBoundingClientRect().height;
    tip.style.left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2))+'px';
    const above=r.top-h-9;
    tip.style.top=Math.max(8,Math.min(window.innerHeight-h-8,above<8?r.bottom+9:above))+'px';
  }

  // Replacing the core selector under a stationary pointer fires mouseover.
  // Require real movement there so keyboard navigation can dismiss the tip.
  document.addEventListener('mouseover',e=>{
    const el=e.target.closest?.(perkSelector);
    if(el)show(el);
  });
  document.addEventListener('mousemove',e=>{
    if(anchor&&!anchor.isConnected)dismiss();
    if(e.target===c)return;
    const el=e.target.closest?.(coreSelector);
    if(el&&el!==anchor)show(el);
  });
  document.addEventListener('focusin',e=>{
    const el=e.target.closest?.(perkSelector+','+coreSelector);
    if(el)show(el);
    else if(anchor)dismiss();
  });
  function leave(e){
    if(anchor?.contains(e.target)&&!anchor.contains(e.relatedTarget))dismiss();
  }
  document.addEventListener('mouseout',leave);
  document.addEventListener('focusout',leave);
  document.addEventListener('keydown',e=>{
    if(anchor&&['Escape','ArrowLeft','ArrowRight','Enter','p','P'].includes(e.key))dismiss();
  });
  document.addEventListener('pointerdown',e=>{
    if(anchor&&!anchor.contains(e.target))dismiss();
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('.core-holo-mini-icon');
    if(button)show(button);
    else if(anchor&&!anchor.isConnected)dismiss();
  });
  const reposition=()=>{if(anchor)show(anchor);};
  document.addEventListener('scroll',reposition,true);
  window.addEventListener('resize',reposition);
  window.addEventListener('blur',dismiss);
  return dismiss;
}


// The arena HUD lives outside the reusable modal. Its nodes survive every room.
const hud = Object.fromEntries([
  'particlePanel',
  'flightStick',
  'pauseBtn',
  'radar',
  'minimap',
  'radarToggle',
  'closeStats',
  'roomHud',
  'roomTitle',
  'roomDetails',
  'roomObjective',
  'taskMeter',
  'bossStatus',
  'bossOne',
  'bossTwo',
  'bossAlert',
  'hptext',
  'hpbar',
  'shieldbar',
  'shieldValue',
  'shieldTrack',
  'shardCountHud',
  'levelText',
  'xpbar',
  'ultimateHud',
  'ultimatePct',
  'skillHud',
  'skillStatus',
  'skillCharges',
  'dashHud',
  'dashStatus',
  'dashCharges',
  'statusHud',
  'combatStatsToggle',
  'combatStatsPanel',
  'companionMetrics'
].map(id => [id, $(id)]));
hud.particlePanel.querySelector('.shard-glyph').innerHTML=icon('shards','⬡');
hud.particlePanel.querySelector('.shield-glyph').innerHTML=icon('shield','◇');
let skillIconCore;
const metricRows = Object.keys(roomCombatStats).map(key => ({
  key,
  value:$(key+'Value'),
  bar:$(key+'Bar')
}));
const metricFormat = new Intl.NumberFormat();

function setHudText(node, text){
  if(node.textContent !== text)node.textContent = text;
}

function setHudTitle(node, title){
  if(node.title !== title)node.title = title;
}

function setHudWidth(node, percentage){
  if(!Number.isFinite(percentage))return;
  const width = Math.round(Math.max(0, Math.min(100, percentage))*10)/10 + '%';
  if(node.style.width !== width)node.style.width = width;
}

function setRadarExpanded(open){
  hud.radar.classList.toggle('expanded',open);
  hud.radarToggle.setAttribute('aria-expanded',String(open));
  const label=open?'Collapse radar':'Expand radar';
  hud.radarToggle.setAttribute('aria-label',label);
  hud.radarToggle.title=label+(touchFlight()?'':' (M)');
}

function setCombatStatsOpen(open){
  if(open)setRadarExpanded(false);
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

function toggleRadar(){
  const expand=!hud.radar.classList.contains('expanded');
  if(expand)setCombatStatsOpen(false);
  setRadarExpanded(expand);
  sfx('ui');
}

function setupCombatHudHandlers(){
  for(const query of [touchPrompts,finePointer,portraitScreen])query.addEventListener('change',syncFlightHud);
  hud.combatStatsToggle.addEventListener('click',toggleCombatStats);
  hud.closeStats.addEventListener('click',()=>{
    setCombatStatsOpen(false);
    hud.combatStatsToggle.focus({preventScroll:true});
  });
  hud.radarToggle.addEventListener('click',toggleRadar);
  // Keep taps on the arena available for steering and manual fire.
  c.addEventListener('pointerdown',()=>{
    if(hud.radar.classList.contains('expanded'))setRadarExpanded(false);
  });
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
  case 'ambush': return `Defeat enemies  ${roomObjective.kills||0}/${roomObjective.target}`;
  case 'storm':return 'Dodge falling stars  ·  '+Math.ceil(roomObjective.hazard.left)+'s';
  case 'ring':{
    const ring=roomObjective.hazard;
    return (dist(player,ring)>ring.r?'Get inside in '+Math.ceil(ring.pulse)+'s':'Stay in the ring')+'  ·  '+Math.ceil(ring.left)+'s';
  }
  case 'survival': return `Survive  ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'defense': return `Protect ship · ${Math.ceil(defenseShip?.hp||0)} HP · ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'escort': return `Escort  ${escortRoute?.index||0}/${escortRoute?.points?.length||0}  ·  ${Math.ceil(defenseShip?.hp||0)} HP`;
  case 'multiObjective': return `Capture beacons  ${objectiveNodes.filter(n=>n.captured).length}/3`;
  case 'lockdown': return `Find keys  ${keyNodes.filter(k=>k.collected).length}/3`;
  case 'challenge': return `Defeat enemies  ${roomObjective.kills||0}/${roomObjective.target||0}  ·  +${challengeModifier?.bonusShards||0} Void Shards`;
  case 'cargo': return cargoRoute ? `${cargoRoute.picked?'Deliver to '+cargoRoute.toLabel:'Pick up at '+cargoRoute.fromLabel}  ·  ${cargoRoute.delivered}/${cargoRoute.total}` : 'CARGO TRANSFER';
  case 'miniboss': return blackHole?.hp>0?(enemies.some(e=>e.isMiniBoss&&e.hp>0)?'Destroy both targets':'Destroy the Singularity'):'Defeat the miniboss';
  case 'finalboss':
  if(blackHole?.hollowSun)return blackHole.jet?'Dodge the twin jets':'Destroy the Hollow Sun · Phase '+blackHole.bossPhase;
  return 'Defeat the final boss';
  default: return 'Destroy the Singularity';
  }
}

// Build the two possible rows once. A shield can still have HP while a
// broken guard lets damage through, so its meter is independent of guard.
function createBossRow(host){
  host.innerHTML=`
  <div class="boss-heading"><strong></strong><span class="boss-phase"></span><span class="boss-armor"></span>
   <span class="boss-hp"></span><b class="boss-percent"></b></div>
  <div class="boss-track" role="meter" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  <div class="boss-defenses">
   <span class="boss-shield"><b></b><em><i></i></em></span>
   <span class="boss-guard"><b></b><em><i></i></em></span>
  </div>
  <div class="boss-effects">
   <div class="boss-buffs" role="group"></div>
   <div class="boss-debuffs" role="group"></div>
  </div>`;
  const select=selector=>host.querySelector(selector);
  const buffs=select('.boss-buffs'),debuffs=select('.boss-debuffs');
  return {
    host,
    name:select('strong'),
    phase:select('.boss-phase'),
    armor:select('.boss-armor'),
    hp:select('.boss-hp'),
    percent:select('.boss-percent'),
    meter:select('.boss-track'),
    fill:select('.boss-track i'),
    shield:select('.boss-shield'),
    guard:select('.boss-guard'),
    buffs,debuffs,
    updateBuffs:createBossBuffs(buffs),
    updateDebuffs:createBossDebuffs(debuffs)
  };
}
const bossRows=[hud.bossOne,hud.bossTwo].map(createBossRow);

function showBossPart(node,visible){
  const hidden=!visible;
  if(node.hidden!==hidden)node.hidden=hidden;
}

function renderBossDefense(track,label,value,max){
  const visible=value>0&&max>0;
  showBossPart(track,visible);
  if(!visible)return;
  setHudText(track.firstElementChild,label+' '+metricFormat.format(Math.ceil(value)));
  setHudWidth(track.lastElementChild.firstElementChild,100*value/max);
}

function bossDisplayName(boss){
  if(boss===blackHole)return boss.isFinalBoss?world().boss:'SINGULARITY';
  return boss.type||boss.name||'Boss';
}

function renderBossRow(row,boss,now){
  const final=boss===blackHole&&boss.isFinalBoss;
  const name=bossDisplayName(boss);
  const percent=Math.min(100,100*boss.hp/boss.maxHp);
  const displayed=percent===100?100:Math.max(1,Math.min(99,Math.round(percent)));
  const hp=metricFormat.format(Math.ceil(boss.hp))+' / '+metricFormat.format(Math.ceil(boss.maxHp));
  const guard=final&&!boss.hollowSun&&boss.bossPhase===2;
  const broken=guard&&boss.breakStun>0;
  showBossPart(row.host,true);
  if(row.name.textContent!==name){
    setHudText(row.name,name);
    row.buffs.setAttribute('aria-label',name+' buffs');
    row.debuffs.setAttribute('aria-label',name+' debuffs');
  }
  setHudText(row.phase,final?'Phase '+(boss.bossPhase||1):'');
  const def=enemyDefense(boss);
  setHudText(row.armor,def+' DEF');
  row.armor.classList.toggle('shredded',def<boss.armor);
  setHudText(row.hp,hp+' HP');
  setHudText(row.percent,displayed+'%');
  setHudWidth(row.fill,percent);
  row.host.classList.toggle('critical',percent<=25);
  row.host.classList.toggle('broken',broken);
  const label=name+' health',value=String(displayed);
  if(row.meter.getAttribute('aria-label')!==label)row.meter.setAttribute('aria-label',label);
  if(row.meter.getAttribute('aria-valuenow')!==value)row.meter.setAttribute('aria-valuenow',value);
  renderBossDefense(row.shield,broken?'Shield bypassed':'Shield',boss.shieldHp,boss.shieldMax);
  renderBossDefense(row.guard,'Guard',guard&&!broken?(boss.breakHp??boss.breakMaxHp):0,boss.breakMaxHp);
  row.updateBuffs(boss,survival);
  row.updateDebuffs(boss,blackHole,core.id==='corvus'?skillFx:null,now,player.frostStormTimer);
}

function liveBoss(boss){
  return boss&&!boss.dead&&!boss.inactive&&boss.hp>0&&Number.isFinite(boss.hp)&&boss.maxHp>0&&Number.isFinite(boss.maxHp);
}

// Resolve the same targets in the same order for the HUD and pause screen.
// Read the combat objects on pause even if the previous HUD frame was hidden.
function visitBossTargets(visit){
  let count=0;
  if(!drill&&(survival||roomType==='miniboss')){
    for(const boss of enemies){
      if(boss===blackHole||!(boss.isMiniBoss||boss.isBoss||boss.role==='boss'||boss.role==='miniboss')||!liveBoss(boss))continue;
      visit(boss,count++);
      if(count===bossRows.length)break;
    }
  }
  // In a miniboss room the Singularity is a second, independent objective.
  if(!drill&&!survival&&count<bossRows.length&&liveBoss(blackHole)&&
    (blackHole.isFinalBoss||roomType==='singularity'||roomType==='miniboss')){
    visit(blackHole,count++);
  }
  return count;
}

function readBossBuffs(){
  const buffs=[];
  visitBossTargets(boss=>buffs.push(...bossBuffEntries(boss,survival,bossDisplayName(boss))));
  return buffs;
}

function renderBossStatus(){
  const now=performance.now();
  const count=visitBossTargets((boss,index)=>renderBossRow(bossRows[index],boss,now));
  for(let i=count;i<bossRows.length;i++){
    const row=bossRows[i];
    if(!row.host.hidden){
      row.updateBuffs(null);
      row.updateDebuffs(null);
    }
    showBossPart(row.host,false);
  }
  showBossPart(hud.bossStatus,count>0);
  const remaining=survival&&!drill?Math.ceil(survival.nextBoss-roomTime):0;
  const warning=remaining>0&&remaining<=8&&count<(survival.nextBoss>=210?2:1);
  showBossPart(hud.bossAlert,warning);
  if(warning)setHudText(hud.bossAlert,'BOSS IN '+remaining+'s');
}

function renderTaskMeter(value,total){
  const track=hud.taskMeter;
  track.hidden=!(total>0);
  if(!track.hidden)setHudWidth(track.firstElementChild,value/total*100);
}

function renderRoomHud(){
  const destination=world();
  const count=enemies.length+(blackHole&&!blackHole.inactive&&blackHole.hp>0?1:0);
  setHudText(hud.roomTitle,destination.name+'  ·  ROOM '+String(room).padStart(2,'0')+' / '+destination.rooms);
  const hunt=roomObjective.signal;
  const detail=hunt?.hunt?(hunt.reward?'★ '+hunt.reward:'★ HUNT '+(2-hunt.left)+'/2'):count+(count===1?' ENEMY':' ENEMIES');
  setHudText(hud.roomDetails,roomTypeName()+(player.route?.risk?'  ·  SURGE':'')+'  ·  '+detail);
  setHudText(hud.roomObjective,roomObjectiveText());
  hud.roomObjective.classList.toggle('critical',roomType==='defense'&&defenseShip?.hp<70);
  switch(roomType){
  case 'horde':
  case 'ambush':
  case 'challenge':
  return renderTaskMeter(roomObjective.kills||0,roomObjective.target);
  case 'multiObjective':return renderTaskMeter(objectiveNodes.filter(n=>n.captured).length,objectiveNodes.length);
  case 'lockdown':return renderTaskMeter(keyNodes.filter(k=>k.collected).length,keyNodes.length);
  case 'cargo': return renderTaskMeter(cargoRoute?.delivered,cargoRoute?.total);
  case 'escort':return renderTaskMeter(escortRoute?.index,escortRoute?.points?.length);
  case 'storm':
  case 'ring':
  case 'defense':
  case 'survival':return renderTaskMeter(roomTime,roomObjective.duration);
  default:return renderTaskMeter(0,0);
  }
}

function renderDrillHud(){
  const touch=touchFlight();
  const complete=drill.done;
  const cue=drill.cue;
  const key=touch?'':cue.key+'  ·  ';
  const step=drill.index+1;
  const progress=drill.goal>1?'  '+drill.count+'/'+drill.goal:'';
  const label=drill.courseId==='basic'?'BASIC':core.name.replace(/ CORE$/,'');
  setHudText(hud.roomTitle,label+'  '+step+' / '+drill.total);
  setHudText(hud.roomDetails,drill.title+progress);
  const hint=drill.id==='attack'&&saveData.attackMode==='lmb'
  ?(touch?'Tap a drone to fire. Hold to keep shooting.':'Left-click a drone to fire. Hold to keep shooting.')
  :key+(touch?cue.touch:cue.hint);
  const demo=complete&&drill.courseId!=='basic'&&(drill.id==='skill'||drill.id==='ultimate');
  setHudText(hud.roomObjective,demo&&!drill.releaseTime?cue.hint:complete?'COMPLETE':hint);
  hud.roomHud.classList.toggle('task-done',complete);
  renderTaskMeter(drill.index+drill.count/drill.goal,drill.total);
}

const portraitScreen=matchMedia('(orientation:portrait)');
const touchPrompts=matchMedia('(pointer:coarse), (any-pointer:coarse)');
const finePointer=matchMedia('(pointer:fine)');
function touchFlight(){
  // A mouse-first laptop can also report a touchscreen.
  return !finePointer.matches&&(touchPrompts.matches||globalThis.navigator?.maxTouchPoints>0);
}
function syncFlightHud(){
  const touch=touchFlight();
  hud.dashHud.querySelector('b').innerHTML=icon('speed','')+(touch?'<span>DASH</span>':'<kbd>SPACE</kbd>');
  const visible=touch&&c.tabIndex===0;
  hud.flightStick.hidden=!visible;
  const screen=hud.flightStick.parentElement;
  screen.classList.toggle('touch-combat',state==='playing'&&touch);
  screen.classList.toggle('desktop-combat',state==='playing'&&!touch);
  setRadarExpanded(false);
  hud.flightStick.classList.toggle('navigating',state==='station'||state==='portal');
  if(!visible&&movement.stickId!=null)movement.releaseStick();
}
function focusDrillControls(){
  hudAction=drill?.action;
  hud.roomHud.classList.toggle('training',!!drill);
  hud.roomHud.classList.remove('task-done');
  hud.roomObjective.classList.remove('critical');
  if(drill)hud.taskMeter.style.setProperty('--steps',drill.total);
  if(drill)hud.roomHud.setAttribute('role','status');
  else hud.roomHud.removeAttribute('role');
  for(const [button,action] of [[hud.dashHud,'dash'],[hud.skillHud,'skill'],[hud.ultimateHud,'ultimate']]){
    button.disabled=!!drill&&drill.action!==action;
    button.classList.toggle('task-control',!!drill&&drill.action===action);
  }
}


let hudDirty = true;
function updateUI(){
  hudDirty = true;
}

function currentShieldHp(){
  return Math.max(0,player.keystone||0)+Math.max(0,player.skillShieldHp||0)+Math.max(0,player.companionShieldHp||0)+
  Math.max(0,player.companionBarrierHp||0)+
  (core?.id==='frost' && player.frostEmergencyTimer>0 ? Math.max(0,player.frostEmergencyShield||0) : 0)+(core?.id==='vengeance' ?
  Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0) : 0);
}

let lastShieldHp;
function renderVitals(shieldHp=currentShieldHp()){
  lastShieldHp=shieldHp;
  const shield = String(Math.ceil(shieldHp));
  setHudText(hud.hptext,`${Math.ceil(player.hp)} / ${player.maxHp}`);
  setHudWidth(hud.hpbar,player.hp/player.maxHp*100);
  hud.particlePanel.classList.toggle('low-hp',player.hp < player.maxHp * .3);
  setHudText(hud.shieldValue,shield);
  setHudWidth(hud.shieldbar,shieldHp/Math.max(1,player.maxHp)*100);
  const track = hud.shieldTrack;
  const max = String(Math.max(player.maxHp,Math.ceil(shieldHp)));
  if(track.getAttribute('aria-valuemax')!==max)track.setAttribute('aria-valuemax',max);
  if(track.getAttribute('aria-valuenow')!==shield)track.setAttribute('aria-valuenow',shield);
  setHudText(hud.shardCountHud, String(shards));
  setHudText(hud.levelText, `LV ${level} · ${Math.floor(xp)} / ${xpNext} XP`);
  setHudWidth(hud.xpbar, xp/xpNext*100);
}

// Failed casts highlight the existing energy or cooldown readout.
const unavailableTimers=new WeakMap();
function indicateUnavailable(button){
  sfx('unavailable');
  clearTimeout(unavailableTimers.get(button));
  button.classList.add('unavailable');
  unavailableTimers.set(button,setTimeout(()=>button.classList.remove('unavailable'),520));
}

// The rail measures the next charge. A lit frame means the action can be
// used now, even if another dash or Nature charge is still recharging.
const readyAt={dash:null,skill:null,ultimate:null};
// Observe availability here so cooldown reductions and refunded charges count.
// A new pilot or a locked training button must never trigger a refill sound.
const waitingForCharge={dash:null,skill:null};
function setAbilityMeter(button,action,available,fraction){
  const enabled=!button.disabled&&trainingAction(action);
  const ready=available&&enabled;
  if(action!=='ultimate'){
    if(ready&&waitingForCharge[action]===player)sfx(action+'_ready');
    waitingForCharge[action]=enabled&&!available?player:null;
  }
  const fill=String(Math.floor(Math.max(0,Math.min(1,fraction))*100)/100);
  if(button.style.getPropertyValue('--fill')!==fill)button.style.setProperty('--fill',fill);
  // Each new room restarts the combat clock. Suppress stale entrance cues.
  if(readyAt[action]!==null&&combatVisuals.time<readyAt[action])readyAt[action]=-1;
  if(ready!==(readyAt[action]!==null)){
    readyAt[action]=ready?combatVisuals.time:null;
    button.classList.toggle('ready',ready);
    if(ready){
      button.classList.remove('unavailable');
      if(action==='ultimate')sfx('ready');
    }
  }
  return ready;
}

function renderUltimateMeter(){
  // Drone hits and the cast sequence can change availability between vitals updates.
  const casting=!!ultimateCinematic, active=blackSunActive()||player?.sovereign>0;
  const recast=!casting&&recastField(true);
  hud.ultimateHud.classList.toggle('can-recast',!!recast);
  const ready=setAbilityMeter(hud.ultimateHud,'ultimate',energy>=100&&!casting&&!active,energy/100);
  const status=casting?'CASTING':active?'ACTIVE':ready?'READY':Math.floor(energy)+'%';
  setHudText(hud.ultimatePct,recast||status);
  if(recast){setHudTitle(hud.ultimateHud,'Q · '+recast+' EARLY');return;}
  setHudTitle(hud.ultimateHud,`${coreDetails[core?.id]?.ultimateName||'Ultimate'} · ${Math.floor(energy)}/100 energy · Q to cast${core?.id==='remielle'?' · Void Burst '+(player.voidflares||0)+'/'+(player.maxVoidflares||3):''}`);
}

// Circular controls flank the icon with the two charge pips so the
// cooldown stays centered, including double-digit recharge times.
function setChargeStatus(counter,status,pips,text){
  setHudText(counter,pips);
  setHudText(status,text);
}

function renderAbilities(){
  const eTier=player.ascension>=15?3:player.ascension>=5?1:0;
  const qTier=player.ascension>=20?4:0;
  const artKey=core?.id+'-'+eTier+'-'+qTier;
  if(core&&skillIconCore!==artKey){
    skillIconCore=artKey;
    hud.skillHud.classList.toggle('evolved',!!eTier);
    hud.ultimateHud.classList.toggle('evolved',!!qTier);
    hud.skillHud.querySelector('b').innerHTML=(eTier?evolutionIcon(core.id,eTier-1,'✦'):abilityIcon(core.id,2,''))+'<kbd>E</kbd>';
    hud.ultimateHud.querySelector('b').innerHTML=(qTier?evolutionIcon(core.id,3,'✦'):abilityIcon(core.id,3,''))+'<kbd>Q</kbd>';
    hud.ultimateHud.style.setProperty('--core-color',core.color||'#b28cff');
  }
  renderUltimateMeter();
  const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
  const pips='◆'.repeat(charges)+'◇'.repeat(cap-charges);
  const cooldown=dashCooldown>0?Math.max(.1,dashCooldown).toFixed(1)+'s':'';
  const dashReady=setAbilityMeter(hud.dashHud,'dash',charges>0,charges>=cap?1:1-dashCooldown/dashCooldownDuration());
  const dashEnabled=trainingAction('dash');
  setChargeStatus(hud.dashCharges,hud.dashStatus,cap>1&&dashEnabled?pips:'',
    !dashEnabled?'—':dashReady&&charges>=cap?'READY':cooldown||'WAIT');
  setHudTitle(hud.dashHud,`Space · Dash through shots to clear them and gain 4 energy per dash · ${charges}/${cap} charges · ${cooldown?cooldown+' to next charge':'Ready'}`);

  const recast=recastField(false);
  hud.skillHud.classList.toggle('can-recast',!!recast);
  if(core?.id==='nature'){
    const count=player.natureDroneCharges||0,max=Math.min(2,player.natureDroneCap||2);
    const timer=Math.max(0,player.natureDroneChargeTimer||0);
    const time=Math.max(.1,timer*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1)/(player.natureSeedling?1.2:1)).toFixed(1)+'s';
    const pips='◆'.repeat(count)+'◇'.repeat(Math.max(0,max-count));
    setAbilityMeter(hud.skillHud,'skill',count>0,count>=max?1:1-timer/12);
    setChargeStatus(hud.skillCharges,hud.skillStatus,pips,count<max?time:'READY');
    setHudTitle(hud.skillHud,`${coreDetails.nature.skillName} · E · ${count}/${max} charges · ${count<max?time+' until next charge':'Fully charged'} · ${natureDrones.filter(d=>d.hp>0).length}/${player.natureDroneCap||2} drones`);
  }else{
    const cd=Math.max(0,player.skillCooldown||0);
    const duration=core?.id==='vengeance'?16*cooldownFactor()*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1):coreSkillCooldown();
    const ready=setAbilityMeter(hud.skillHud,'skill',cd<=0,1-cd/duration);
    const status=!trainingAction('skill')?'—':ready?'READY':Math.max(.1,cd).toFixed(1)+'s';
    setChargeStatus(hud.skillCharges,hud.skillStatus,'',recast||status);
    setHudTitle(hud.skillHud,recast?'E · LAUNCH EARLY':`${coreDetails[core?.id]?.skillName||'Core skill'} · E · ${cd>0?status+' cooldown':'Ready'} · Rank ${player.skillLevel||0}`);
  }
}

const radarContext=hud.minimap.getContext('2d');
let radarTime=-Infinity;
let hudState,hudDrill,hudAction;
function renderHud(){
  const playing = state==='playing' && !!player;
  renderFieldMarket(playing);
  if(state!==hudState||drill!==hudDrill){
    hudDrill=drill;
    focusDrillControls();
    hudState = state;
    if(!playing)movement.clear();
    c.tabIndex = playing || state==='portal' || state==='station' ? 0 : -1;
    syncFlightHud();
    hud.radar.hidden=!playing;
    hud.bossStatus.hidden=true;
    hud.bossAlert.hidden=true;
    radarTime=-Infinity;
    hud.roomHud.hidden = !playing && (state!=='portal'||!!player?.routeFork);
    hud.particlePanel.style.display = playing?'var(--vitals-layout,block)':'none';
    hud.combatStatsToggle.style.display = playing?'flex':'none';
    for(const button of [hud.ultimateHud,hud.skillHud,hud.dashHud]){
      button.style.display = playing?'grid':'none';
    }
    hud.pauseBtn.style.display = ['playing','portal','station','collapse'].includes(state)?'inline-flex':'none';
    if(!playing){
      setCombatStatsOpen(false);
      hud.statusHud.style.display = 'none';
    }
    hudDirty = true;
  }
  if(drill&&(playing||state==='portal')){
    if(hudAction!==drill.action)focusDrillControls();
    renderDrillHud();
  }
  if(!playing)return;
  if(combatVisuals.time<radarTime||combatVisuals.time-radarTime>=.05){
    radarTime=combatVisuals.time;
    drawMinimap(radarContext,W,H,camera,player,movement,enemies.filter(e=>!e.inactive),blackHole,environmentHazards,
    defenseShip,cargoRoute,objectiveNodes,keyNodes,roomType==='lockdown'?keyMaze:null);
  }
  // Ward and companion timers may expire without any other HUD event.
  const shieldHp=currentShieldHp();
  if(hudDirty||shieldHp!==lastShieldHp){
    hudDirty = false;
    renderVitals(shieldHp);
  }
  renderBossStatus();
  if(survival)renderSurvivalHud();
  else if(!drill)renderRoomHud();
  renderAbilities();
  renderStatusHud();
  flushCombatStats();
}


function updateAetherBeamQueue(dt){
  if(state!=='playing'||core?.id!=='nova'||!player?.aetherBeamQueue?.length)return;
  const ray=nextAetherBeam(player,dt,getPrimaryAttackTarget,movement.fire?.held?movement.fire:null);
  if(!ray)return;
  const {x,y,ux,uy,length,damage}=ray;
  sfx('aether_beam');
  skillFx.push({type:'aetherTwinBeam',x1:x,y1:y,x2:x+ux*length,y2:y+uy*length,life:.52,max:.52,extra:ray.extra});
  // Every beam pierces once per enemy. A hit by one emitter never consumes
  // the next emitter's hit, even if both choose the same enemy.
  for(const t of [...enemies,blackHole]){
    if(!inAetherBeam(ray,t)||t.delusion>0)continue;
    applyDamage(t,damage*(t===blackHole||t.isMiniBoss||t.isBoss||t.isFinalBoss?1.65:1),'#f6edac',true,'AETHER TWIN BEAM',false,ray.omega?ray:null);
    if(t!==blackHole&&!t.isMiniBoss&&!t.isFinalBoss&&!t.isBoss&&!['boss','miniboss','warden'].includes(t.role)){
      const knock=Math.min(38,14+damage*.025),d=Math.hypot(t.x-x,t.y-y)||1;
      t.x+=(t.x-x)/d*knock;
      t.y+=(t.y-y)/d*knock;
      t.stunned=Math.max(t.stunned||0,.5);
    }
    burst(t.x,t.y,'#f6edac',5);
  }
}

function advanceLightningArcs(dt){
  for(const arc of lightningArcs)arc.life-=dt;
  compactEffectsByLife(lightningArcs);
}

// A shatter or burning explosion can kill an enemy earlier in the array.
// Resolve those kills before cleanup so their XP and triggers aren't lost.
function resolveDefeatedEnemies(){
  let repeat;
  do{
    repeat=false;
    for(const e of enemies){
      if(!(e.hp<=0)||e.dead)continue;
      e.dead=true;
      killEnemy(e);
      repeat=true;
    }
  }while(repeat);
  enemies=enemies.filter(e=>e.hp>0);
}


function update(dt){
  if(state==='station'){updateStation(dt);return;}
  if(state==='portal'){updatePortalFlight(dt);return;}
  if(state==='portalTransition'&&portalTransition){updateRouteTransition(dt);return;}

  if(ultimateCinematic){
    // A basic attack or E fired just before Q must finish during the charge.
    if(core?.id==='flash')advanceLightningArcs(dt);
    ultimateCinematic.timer-=dt;
    if(ultimateCinematic.timer<=0){
      endUltimateCinematic();
      resolveUltimateCast();
    }
    return;
  }
  // Keep short presentation-only effects alive while gameplay is paused for the level-up reveal.
  if(state==='levelupIntro'){
    for(const star of stars){
      star.y+=((star.s===1?24:46)+(star.p%2)*7)*dt;
      star.x-=(((star.s===1?24:46)+(star.p%2)*7)*.13)*dt;
      if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
      if(star.x<-2)star.x=W+2;
    }
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;}
    compactEffectsByLife(particles);
    for(const fx of skillFx)if(!fx.ascended&&!fx.type?.startsWith('aether'))fx.life-=dt;
    compactEffectsByLife(skillFx);
    return;
  }
  // Drift the starfield while the Explorer is in flight. Nearby/brighter stars move faster to create depth.
  if(player&&!reducedMotion.matches&&['playing','portal','collapse','portalTransition','roomTransition'].includes(state)){
    for(const star of stars){
      const speed=state==='playing'?(star.s===1?2:5):(star.s===1?24:46)+(star.p%2)*7;
      star.y+=speed*dt;
      star.x-=speed*.13*dt;
      if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
      if(star.x<-2)star.x=W+2;
    }
  }
  if(blackHole)updateElementalEffects(blackHole,dt);
  if(player)player.eventideHealTimer=2.5;
  updatePrismAllies(dt);
  if(roomTransition){
    const transition=roomTransition;
    transition.elapsed+=dt;
    if(transition.phase==='out'&&transition.elapsed>=transition.fadeOut){
      transition.phase='in';
      transition.elapsed=0;
      transition.callback?.();
    }else if(transition.phase==='in'&&transition.elapsed>=transition.fadeIn){roomTransition=null;}
    return;
  }
  updateDamageTexts(dt);
  if(state==='playing')updateCompanionCombat(dt);
  if(player?.dashMomentumTimer>0)player.dashMomentumTimer=Math.max(0,player.dashMomentumTimer-dt);
  if(player?.voidWeaponBloodTimer>0)player.voidWeaponBloodTimer=Math.max(0,player.voidWeaponBloodTimer-dt);
  if(player&&core&&state==='playing'&&(player.pulseAura||0)>0){
    const pulseRank=Math.min(8,Math.ceil(player.pulseAura/24));
    player.pulseTimer=(player.pulseTimer||0)-dt;
    if(player.pulseTimer<=0){
      player.pulseTimer=2.25;
      const radius=80+pulseRank*10,pulseDamage=player.damage*(.38+(pulseRank-1)*.10),pulseColor=core.color||'#72f6ff';
      skillFx.push({type:'pulseReactor',x:player.x,y:player.y,life:.48,max:.48,radius,color:pulseColor});
      burst(player.x,player.y,pulseColor,Math.min(18,7+pulseRank));
      for(const target of enemies){
        if(target.hp>0&&dist(player,target)<=radius+(target.r||0)){applyDamage(target,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(target.x,target.y,pulseColor,3);}
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<=radius+(blackHole.r||0)){
        applyDamage(blackHole,pulseDamage,pulseColor,true,'PULSE REACTOR');
        burst(blackHole.x,blackHole.y,pulseColor,5);
      }
    }
  }
  updateAlliedDrones(dt);
  advanceLightningArcs(dt);
  if(state==='collapse'){
    updateCollapse(dt);
    return;
  }
  if(state!=='playing')return;
  if(player?.roomEntry){
    const a=player.roomEntry;
    a.elapsed+=dt;
    const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);
    player.x=a.startX+(a.targetX-a.startX)*e;
    player.y=a.startY+(a.targetY-a.startY)*e;
    if(t>=1){player.x=a.targetX;player.y=a.targetY;player.roomEntry=null;}else{return;}
  }
  advanceRoomClock(dt);
  if(state!=='playing')return;
  if(updateObjectives(dt))return;
  updateCoreSkill(dt);
  updatePassiveAttacks(dt);
  const step=updatePilotMovement(dt);
  updateAetherBeamQueue(dt);
  updateHazardsAndDrops(dt);

  const bh=blackHole;
  if(!bh||typeof bh!=='object')return;
  updateSingularity(dt,bh);
  if(survival){
    tickSurvival(dt);
    if(state==='dead')return;
  }else updateSpawns(dt,step);

  updatePlayerShots(dt,bh);
  if(updateEnemyFleet(dt))return;
  if(updateHostileShots(dt,bh))return;
  if(bh.hp<=0&&state==='playing'&&!enemies.some(e=>e.isMiniBoss&&e.hp>0)){bh.hp=0;beginCoreCollapse()}
  for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
  compactEffectsByLife(particles);
  updateUI()
}


function updateAlliedDrones(dt){
  // Nature Core: persistent companion AI. Drones orbit the player, support healing/buffs, and fire visible thorn bolts.
  if(core?.id==='nature'&&player&&state==='playing'){
    player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-dt*(player.natureSeedling?1.2:1)/(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1));
    const natureChargeCap=Math.min(2,player.natureDroneCap||2);
    if(player.natureDroneChargeTimer<=0&&(player.natureDroneCharges||0)<natureChargeCap){
      player.natureDroneCharges=(player.natureDroneCharges||0)+1;
      player.natureDroneChargeTimer=player.natureDroneCharges<natureChargeCap?12:0;
    }
    natureDrones=natureDrones.filter(d=>d.hp>0);
    player.natureDrones=natureDrones;
    const guard=player.path==='Guardian',predator=player.path==='Predator';
    const focus=predator&&player.ascension>=15?enemies.find(t=>t.hp>0&&!(t.delusion>0)&&(t.rooted>0||t.vineBound>0)&&withinCoreRange(player,t)):null;
    natureDrones.forEach((d,i)=>{
      d.guardTime=Math.max(0,(d.guardTime||0)-dt);
      d.empowerTimer=Math.max(0,(d.empowerTimer||0)-dt);
      d.empowered=(d.empowerTimer||0)>0;
      d.angle=(d.angle||0)+dt*(d.type==='support'?.9:1.3);
      const radius=player.ascension>=20&&player.natureUltBuffTimer>0?106:guard?34:predator?72:42;
      const angle=player.path?natureDrones[0].angle+2*Math.PI*i/natureDrones.length:d.angle+i*Math.PI;
      const tx=player.x+Math.cos(angle)*radius,ty=player.y+Math.sin(angle)*radius*.78;
      d.x+=(tx-d.x)*Math.min(1,dt*4);
      d.y+=(ty-d.y)*Math.min(1,dt*4);
      d.attackTimer=(d.attackTimer||0)-dt;
      d.healTimer=(d.healTimer||0)-dt;
      if(d.type==='support'){
        if(d.healTimer<=0){
          if(player.pollenArmor)relicState().pollen=true;
          if(player.sapReturn&&player.natureDroneChargeTimer>0)player.natureDroneChargeTimer=Math.max(0,player.natureDroneChargeTimer-.6);
          if(player.taproot){
            const target=nearestRelicTarget(player,200);
            if(target){
              target.vineBound=Math.max(1,target.vineBound||0);
              dashEffect('nature',target,24,false,d);
            }
          }
          d.healTimer=Math.max(.25,1.5-(player.natureSupportRateUpgrade||0)*.15-(player.natureUltBuffTimer>0?.45:0));
          addEnergy(.5);
          const healAmount=(guard?1.25:1)*(player.natureOverdrive>0?5:3)*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?(player.natureUltHealMult||1):1);
          const healUnit=(unit,x,y,radius=10)=>{
            const before=unit.hp;
            unit.hp=Math.min(unit.maxHp,unit.hp+healAmount);
            const restored=unit.hp-before;
            if(restored>0){
              damageTexts.push({x:x+rand(-4,4),y:y-radius-10,vx:rand(-5,5),vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#70e58a',crit:false});
              burst(x,y-radius*.25,'#70e58a',3);
            }
            return restored;
          };
          excessHealing(healAmount-Math.max(0,player.maxHp-player.hp));
          healUnit(player,player.x,player.y,player.r);
          for(const ally of natureDrones){
            healUnit(ally,ally.x,ally.y,9);
            skillFx.push({type:'natureHeal',x:ally.x,y:ally.y,life:.55,max:.55,radius:18,color:'#70e58a'});
          }
          player.natureAttackBuff=Math.max(player.natureAttackBuff||0,2.5);
          skillFx.push({type:'natureHeal',x:player.x,y:player.y,life:.55,max:.55,radius:25,color:'#70e58a'});
        }
      }
      else if(d.attackTimer<=0){
        const inRange=e=>e&&e.hp>0&&!e.inactive&&!(e.delusion>0)&&withinCoreRange(player,e)&&dist(d,e)<=CORE_TARGET_RANGE;
        const priorityTargets=enemies.filter(e=>inRange(e)&&(e.isMiniBoss||e.isBoss||e.role==='boss'||e.role==='miniboss'));
        const singularityTarget=blackHole&&inRange(blackHole)?blackHole:null;
        const objectiveTargets=[...priorityTargets,...(singularityTarget?[singularityTarget]:[])];
        const regularTargets=enemies.filter(e=>inRange(e)&&!priorityTargets.includes(e));
        const target=(focus&&inRange(focus)?focus:null)||objectiveTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0]||regularTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0];
        if(target){
          d.attackTimer=Math.max(.22,1.05-(player.natureDpsRateUpgrade||0)*.12-(player.natureUltBuffTimer>0?.25:0))/(predator?1.2:1);
          addEnergy(.5);
          const worldtreeBonus=player.natureWorldtreeProtocol?1+.20*Math.min(4,player.natureWorldtreeProtocol):1;
          bullets.push({
            x:d.x,
            y:d.y,
            vx:(target.x-d.x)/Math.max(1,dist(d,target))*420,
            vy:(target.y-d.y)/Math.max(1,dist(d,target))*420,
            // The pilot's damage already includes Verdant Overdrive.
            damage:player.damage*.48*(focus===target?1.4:1)*(d.empowered?1.25:1)*(1+(player.natureDpsDamageUpgrade||0)*.16)*worldtreeBonus,
            r:4.5,
            life:1.8,
            rangeLeft:CORE_TARGET_RANGE,
            color:'#70e58a',
            natureDroneShot:true,
            natureDroneVine:true,
            owner:'natureDrone'
          });
          skillFx.push({type:'natureMuzzle',x:d.x,y:d.y,life:.24,max:.24,radius:14,color:'#b5ffc0'});
        }
      }
    });
    if(player.natureOverdrive>0)player.natureOverdrive=Math.max(0,player.natureOverdrive-dt);
    if(player.natureUltBuffTimer>0){
      player.natureUltBuffTimer=Math.max(0,player.natureUltBuffTimer-dt);
      if(player.natureUltBuffTimer===0){
        player.damage/=player.natureUltDamageMult||1;
        player.fireRate/=player.natureUltRateMult||1;
        player.natureUltDamageMult=1;
        player.natureUltRateMult=1;
        player.natureUltHealMult=1;
      }
    }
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
        const target=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&withinCoreRange(player,e)&&dist(drone,e)<=CORE_TARGET_RANGE).sort((a,b)=>dist(drone,a)-dist(drone,b))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(drone,blackHole)<=CORE_TARGET_RANGE?blackHole:null);
        if(!target)continue;
        skillMissiles.push({x:drone.x,y:drone.y,vx:0,vy:0,speed:340,damage:player.damage*([.60,.72,.84,.96,1.08][rank-1]),life:4,targetId:target.id??null,targetCore:target===blackHole,color:'#70e58a',r:4,voidWeaponSeed:true,voidWeaponSeedSplash:activeDrones.length>=3});
        skillFx.push({type:'natureMuzzle',x:drone.x,y:drone.y,life:.22,max:.22,radius:12,color:'#b5ffc0'});
      }
    }
  }
}


function updatePrismAllies(dt){
  if(elementalSummons.length&&player&&state==='playing'){
    for(const d of elementalSummons){
      d.lifeTimer=Math.max(0,(d.lifeTimer??12)-dt);
      d.buffTimer=Math.max(0,(d.buffTimer||0)-dt);
      if(d.lifeTimer<=0)continue;
      d.angle=(d.angle||0)+dt*.8;
      const orbit=38+(d.slot||0)*5,targetX=player.x+Math.cos(d.angle)*orbit,targetY=player.y+Math.sin(d.angle)*orbit;
      d.x+=(targetX-d.x)*Math.min(1,dt*5);
      d.y+=(targetY-d.y)*Math.min(1,dt*5);
      d.attackTimer-=dt;
      if(d.attackTimer<=0){
        const target=getPriorityTarget(d,CORE_TARGET_RANGE)||getPriorityTarget(d,Infinity);
        if(target){
          const angle=Math.atan2(target.y-d.y,target.x-d.x),rate=d.buffTimer>0?d.fireRateMult:1,baseDamage=player.damage*.42*(d.damageMult||1);
          d.attackTimer=Math.max(.12,1/((player.fireRate||1)*rate));
          if(d.coreId==='flash'){
            let from=d;
            const hit=new Set();
            for(let n=0;n<3;n++){
              const preferred=n===0&&target&&withinCoreRange(d,target)&&!hit.has(target)?target:null;
              const next=preferred||(enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&!hit.has(e)&&withinCoreRange(d,e)&&dist(from,e)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(from,a)-dist(from,b))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole)&&dist(from,blackHole)<RICOCHET_LINK_RANGE?blackHole:null));
              if(!next)break;
              addLightningArc(from,next);
              applyDamage(next,baseDamage*(n===0?1:.58),'#ffe875',true,'MINI-CORE CHAIN LIGHTNING');
              if(next!==blackHole)burst(next.x,next.y,'#fff4a8',5);
              hit.add(next);
              from=next;
            }
          }else if(d.coreId==='nature'){
            const vineTarget=getPriorityTarget(d,CORE_TARGET_RANGE)||((blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole))?blackHole:null);
            if(vineTarget){
              skillFx.push({type:'natureVine',x:d.x,y:d.y,tx:vineTarget.x,ty:vineTarget.y,life:.24,max:.24,radius:8,color:'#70e58a'});
              applyDamage(vineTarget,baseDamage,'#70e58a',true,'MINI-CORE VINE STRIKE');
              if(vineTarget!==blackHole){
                vineTarget.bound=Math.max(vineTarget.bound||0,2);
                vineTarget.vineBound=Math.max(vineTarget.vineBound||0,2);
              }
              burst(vineTarget.x,vineTarget.y,'#aaffb2',6);
            }
          }else if(d.coreId==='frost'||d.coreId==='ember'){
            const isFrost=d.coreId==='frost',color=isFrost?'#5bdcff':'#ff743d';
            bullets.push({
              x:d.x,
              y:d.y,
              vx:Math.cos(angle)*(isFrost?360:330),
              vy:Math.sin(angle)*(isFrost?360:330),
              r:isFrost?4:4.5,
              damage:baseDamage,
              color,
              el:isFrost?'FROST':'FIRE',
              type:isFrost?'ice':'fire',
              life:2.2,
              rangeLeft:760,
              pierce:0,
              hitEnemies:[],
              elementalSummon:true,
              sourceCore:d.coreId
            });
          }
        }
      }
    }
    elementalSummons=elementalSummons.filter(d=>d.lifeTimer>0);
  }
}


function updateCollapse(dt){
  if(collapseAge===0)startFieldDelivery();
  collapseAge+=dt;
  collapseTimer-=dt;
  if(blackHole){blackHole.spin+=dt*5;blackHole.r=Math.max(1,blackHole.r*(1-dt*.85));}
  for(const orb of xpDrops){
    orb.pulse+=dt*8;
    const dx=player.x-orb.x,dy=player.y-orb.y,d=Math.hypot(dx,dy)||1;
    const speed=360+Math.min(620,d*1.5);
    orb.x+=dx/d*speed*dt;
    orb.y+=dy/d*speed*dt;
    if(d<player.r+orb.r+8){sfx('xp');if(orb.medkit)restoreHull(Math.ceil(player.maxHp*.06));else gainXP(orb.value);orb.life=0;burst(player.x,player.y,'#ff79b8',4)}
  }
  compactEffectsByLife(xpDrops);
  for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
  compactEffectsByLife(particles);
  if(collapseTimer<=0&&(xpDrops.length===0||(currentWorld>=0&&[5,10,15,20].includes(room)))){
    environmentHazards=[];
    hazardSpawnTimer=3.5;
    hazardHitCooldown=0;
    // A clear guarantees the next room's level floor. Never award a
    // second draft for the same level or interrupt a Survival encounter.
    if(currentWorld>=0&&!survival&&room<20&&level<=room&&player)gainXP(Math.max(0,xpNext-xp));
    const defeatedFinalBoss=!!blackHole?.isFinalBoss;
    blackHole=null;
    if(levelUpsPending>0||coreEvolutionQueue.length){
      state='playing';
      pendingWorldComplete=defeatedFinalBoss;
      pendingPortalReveal=!defeatedFinalBoss;
      if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp();
    }else if(defeatedFinalBoss)completeWorld();
    else showPortals();
  }
}


function updateSingularity(dt,bh){
  bh.age=(bh.age||0)+dt;
  const attackScale=aetherRendAttackMultiplier(bh)*(bh.sirenPower??1);
  if(bh.vineBound>0)bh.vineBound=Math.max(0,bh.vineBound-dt);
  if(bh.slow>0)bh.slow=Math.max(0,bh.slow-dt);
  tickVoidBurst(bh,dt);
  if(!bh.inactive&&bh.hp>0){
    if(bh.bleedDuration>0)tickBladeBleed(bh,dt);
    if(bh.burn>0)tickEnemyBurn(bh,dt);
  }
  if(bh.frozen>0)bh.frozen=Math.max(0,bh.frozen-dt);
  if(bh.lumineTimer>0){bh.lumineTimer=Math.max(0,bh.lumineTimer-dt);if(bh.lumineTimer===0)bh.lumineStacks=0;}
  if(bh.hollowSun){
    const jet=bh.jet,windingUp=jet&&jet.age<jet.warning,shotsBefore=enemyShots.length;
    advanceHollowSun(bh,player,dt,enemyShots,attackScale,d=>damagePlayer(d,true,'singularity'),message=>{
      sfx(bh.jet!==jet?'boss_aim':'boss_phase');
      notify(message);
    });
    for(let i=shotsBefore;i<enemyShots.length;i++)enemyShots[i].sourceId='singularity';
    if(enemyShots.length>shotsBefore||(windingUp&&jet.age>=jet.warning))sfx('boss_volley');
    bh.minionTimer-=dt;
    if(bh.hp>0&&bh.minionTimer<=0&&!bh.jet&&enemies.length<3){
      spawnBossMinion('boss');
      bh.minionTimer=6;
    }
  }else{
    if((roomType==='miniboss'||bh.isFinalBoss)&&!bh.inactive){
      bh.minionTimer=(bh.minionTimer??3)-dt;
      if(bh.minionTimer<=0&&enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length<Math.min(26,8+currentWorld*2+Math.floor(level/3))){
        if(bh.isFinalBoss&&bh.bossPhase===2){
          const batch=Math.min(Math.floor(rand(5,8)),Math.max(0,26-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));
          for(let i=0;i<batch;i++)spawnBossMinion('boss');
          bh.minionTimer=6.5;
        }else{
          bh.minionTimer=bh.isFinalBoss?2.8:Math.max(3.4,5.2-room*.035);
          spawnBossMinion(bh.isFinalBoss?'boss':'mini');
        }
      }
      if(bh.isFinalBoss){
        if((bh.bossPhase||1)===1&&bh.hp<=bh.maxHp*.52){
          bh.bossPhase=2;
          if(!bh.shieldTriggered){
            bh.shieldTriggered=true;
            bh.shieldMax=Math.round(bh.maxHp*.38);
            bh.shieldHp=bh.shieldMax;
            bh.shieldPulse=0;
            burst(bh.x,bh.y,'#ff79c6',42);
            skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.9,max:.9,radius:88,color:'#ff79c6'});
            notify('FINAL BOSS · PHASE II · AEGIS SHIELD ACTIVE');
          }
          bh.breakVulnerable=0;
          bh.breakRecover=0;
          bh.breakStun=0;
          bh.breakHp=bh.breakMaxHp;
          bh.debuffTimer=2;
          burst(bh.x,bh.y,'#ff79c6',38);
          sfx('boss_phase');
          notify('FINAL BOSS · PHASE II · BREAK THE CORE');
        }
        if(bh.bossPhase===2){
          if((bh.breakStun||0)>0){
            bh.breakStun=Math.max(0,bh.breakStun-dt);
            bh.stunned=bh.breakStun;
            if(bh.breakStun===0){bh.breakHp=bh.breakMaxHp;bh.stunned=0;sfx('aegis_up');notify('BOSS GUARD RESTORED · BREAK BAR RECHARGED');}
          }else{bh.breakHp=Math.max(0,bh.breakHp??bh.breakMaxHp);}
        }
        bh.debuffTimer=(bh.debuffTimer??5)-dt;
        if(bh.debuffTimer<=0){bh.debuffTimer=bh.isFinalBoss?6:7;if(bh.isFinalBoss)applyWorldBossDebuff(bh);}
      }
    }
    if(roomType==='singularity'&&!bh.inactive&&bh.hp>0){
      if(!bh.halfHpMinionsSpawned&&bh.hp<=bh.maxHp*.5){
        bh.halfHpMinionsSpawned=true;
        const batch=Math.min(4,Math.max(0,16-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));
        for(let i=0;i<batch;i++)spawnBossMinion('mini');
        burst(bh.x,bh.y,'#ffffff',24);
        skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.75,max:.75,radius:82,color:'#ffffff'});
        sfx('portal');
        notify('SINGULARITY BREACH · CORE WARDENS DEPLOYED');
      }
      if((bh.singularityShieldActive||0)>0){
        bh.singularityShieldActive=Math.max(0,bh.singularityShieldActive-dt);
        if(bh.singularityShieldActive===0){
          if(bh.shieldHp>0)sfx('aegis_down');
          bh.shieldHp=0;bh.shieldMax=0;notify('SINGULARITY AEGIS · SHIELD COLLAPSED');
        }
      }else{
        bh.singularityShieldTimer=(bh.singularityShieldTimer??rand(8,12))-dt;
        if(bh.singularityShieldTimer<=0){
          bh.shieldMax=Math.round(bh.maxHp*.24);
          bh.shieldHp=bh.shieldMax;
          bh.singularityShieldActive=4.5;
          bh.singularityShieldTimer=rand(13,17);
          bh.shieldPulse=0;
          burst(bh.x,bh.y,'#ffffff',28);
          skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.8,max:.8,radius:90,color:'#ffffff'});
          sfx('aegis_up');
          notify('SINGULARITY AEGIS · SHIELD ACTIVE');
        }
      }
    }
    if(bh.shieldHp>0&&bh.hp>0){bh.shieldPulse=(bh.shieldPulse||0)+dt*5;}
    if(bh.shieldTriggered&&(bh.shieldHp||0)<=0&&bh.hp>0&&(bh.isFinalBoss||roomType==='miniboss')){
      bh.shieldCooldown=(bh.shieldCooldown??rand(10,14))-dt;
      if(bh.shieldCooldown<=0&&(bh.shieldRecasts||0)<2){
        bh.shieldRecasts=(bh.shieldRecasts||0)+1;
        bh.shieldMax=Math.round(bh.maxHp*(bh.isFinalBoss?(bh.shieldRecasts===1?.22:.16):(bh.shieldRecasts===1?.28:.20)));
        bh.shieldHp=bh.shieldMax;
        bh.shieldPulse=0;
        bh.shieldCooldown=rand(12,17);
        burst(bh.x,bh.y,bh.isFinalBoss?'#ff79c6':'#a8f6ff',30);
        skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.85,max:.85,radius:bh.isFinalBoss?102:78,color:bh.isFinalBoss?'#ff79c6':'#a8f6ff'});
        sfx('aegis_up');
        notify(bh.isFinalBoss?'FINAL BOSS AEGIS · SHIELD REACTIVATED':'SINGULARITY AEGIS · SHIELD REACTIVATED');
      }
    }
    if(bh.isFinalBoss&&!bh.salvo){const ba=Math.atan2(player.y-bh.y,player.x-bh.x);bh.x+=Math.cos(ba)*18*dt;bh.y+=Math.sin(ba)*18*dt;}
    const killGrowth=1+Math.min(1.35,(bh.kills||0)*.09);
    const growthTime=Math.min(150,bh.age*killGrowth);
    bh.r=Math.min(bh.baseR+(bh.elite?24:19),bh.baseR+growthTime*(bh.elite?.16:.13));
    bh.dangerRadius=Math.min(bh.elite?252:232,(bh.elite?190:172)+growthTime*(bh.elite?.40:.36));
    let dx=bh.x-player.x,dy=bh.y-player.y,d=Math.hypot(dx,dy)||1;
    const gravityRange=255+Math.min(45,growthTime*.3);
    if(d<gravityRange){let force=(1-d/gravityRange)*(bh.elite?145:120);player.x+=dx/d*force*dt;player.y+=dy/d*force*dt;}
    if(d<bh.dangerRadius){
      bh.gravityTick-=dt;
      if(bh.gravityTick<=0){
        bh.gravityTick=bh.isFinalBoss?.8:bh.elite?1.05:1.4;
        damagePlayer((bh.isFinalBoss?21:bh.elite?16:10)*attackScale);
        burst(player.x,player.y,bh.elite?'#ff72bd':'#bb85ff',8);
        notify(bh.elite?'ELITE GRAVITY SURGE':'GRAVITY PULSE');
      }
    }
    if(d<bh.r+player.r+4&&(player.contactInv||0)<=0){
      player.contactInv=1.5;
      damagePlayer((bh.isFinalBoss?36:22+room*1.2+(level-1)*1.5)*attackScale);
    }
    if((roomType==='miniboss')&&bh.hp>0&&!bh.shieldTriggered&&bh.hp<=bh.maxHp*.30){
      bh.shieldTriggered=true;
      bh.shieldMax=Math.round(bh.maxHp*.50);
      bh.shieldHp=bh.shieldMax;
      burst(bh.x,bh.y,'#a8f6ff',30);
      sfx('aegis_up');
      notify('MINIBOSS AEGIS · 50% HP SHIELD');
    }
    bh.spin+=dt;
    if(bh.isFinalBoss){
      stepSectorVolley(bh,dt);
      return;
    }
    bh.fire-=dt;
    if(bh.fire<=0&&roomTime>1.5){
      bh.fire=bh.elite?1.05:1.65;
      sfx('hostile_fire',(bh.x-player.x)/CORE_TARGET_RANGE);
      let a=Math.atan2(player.y-bh.y,player.x-bh.x);
      for(let j=0;j<(bh.elite?5:3);j++){
        let aa=a+(j-((bh.elite?5:3)-1)/2)*.22;
        enemyShots.push({
          sourceId:'singularity',
          x:bh.x+Math.cos(aa)*bh.r,
          y:bh.y+Math.sin(aa)*bh.r,
          vx:Math.cos(aa)*(bh.elite?190:150),
          vy:Math.sin(aa)*(bh.elite?190:150),
          r:4,
          life:3,
          damage:(12*(1+room*.02+(level-1)*.025))*attackScale,
          attack:'well',launchLife:3,color:bh.elite?'#ff72bd':'#bb85ff'
        })
      }
    }
  }
}

// Shared by flight and the isolated Field Guide simulation.
function lockSectorFan(aim,enraged,stagger){
  const count=(enraged?11:9)+(stagger?1:0);
  const angles=Array.from({length:count},(_,i)=>aim+(i-(count-1)/2)*.19);
  return {angles,warning:.66,left:.66};
}

function fireSectorFan(bh,shots,damage){
  const speed=bh.bossPhase===2?248:223;
  for(const angle of bh.salvo.angles){
    const x=Math.cos(angle),y=Math.sin(angle);
    shots.push({sourceId:'singularity',x:bh.x+x*bh.r,y:bh.y+y*bh.r,vx:x*speed,vy:y*speed,
      r:5,life:3,color:bh.color||'#ff79c6',attack:'well',launchLife:3,damage});
  }
}

function stepSectorVolley(bh,dt){
  if(bh.hp<=0||bh.breakStun>0)return;
  const enraged=bh.bossPhase===2;
  if(!bh.salvo){
    bh.fire-=dt;
    if(bh.fire>0||roomTime<=1.5)return;
    // A staggered second fan punishes standing in the previous gap.
    const aim=Math.atan2(player.y-bh.y,player.x-bh.x);
    bh.salvo=lockSectorFan(aim,enraged,bh.stagger);
    bh.color=bh.attackTint||'#ff79c6';
    sfx('boss_aim',(bh.x-player.x)/CORE_TARGET_RANGE);
    return;
  }
  if((bh.salvo.left-=dt)>0)return;
  const attackScale=aetherRendAttackMultiplier(bh)*(bh.sirenPower??1);
  fireSectorFan(bh,enemyShots,12*(1+room*.02+(level-1)*.025)*attackScale);
  bh.salvo=null;
  bh.stagger=!bh.stagger;
  bh.fire=enraged?.12:.26;
  sfx('boss_volley',(bh.x-player.x)/CORE_TARGET_RANGE);
}


function updateSpawns(dt,step){
  // Distance travelled advances the spawn clock, while stationary pilots still face waves.
  spawnTimer-=dt+(roamingSector()?step/540:0);
  const hostileCap=drill?0:Math.min(fleetSlots(blackHole),4+Math.floor(room/2.5)+Math.floor(currentWorld/1)+(room>=10?2:0)+(roomType==='escort'?7:0)+(roomType==='multiObjective'?9:0)+(roomType==='challenge'?4:0));
  const hordeStillNeedsKills=!['horde','ambush'].includes(roomType)||roomObjective.kills<roomObjective.target;
  const roomStillNeedsCore=roomType!=='miniboss'||blackHole.hp>0;
  if(roomType!=='finalboss'&&roomStillNeedsCore&&spawnTimer<=0&&hordeStillNeedsKills&&enemies.length<hostileCap){
    if(roomType==='ambush'&&enemies.length+1<hostileCap){
      const entry=enemyApproach();
      spawnEnemy(entry);
      spawnEnemy({x:W-entry.x,y:H-entry.y});
    }else spawnEnemy();
    spawnTimer=Math.max(.18,(player.route?.risk ? .8 : 1)*(roomType==='ambush'?1.45:1)*(1.6-room*.035)*(roomType==='escort'?.48:roomType==='multiObjective'?.42:roomType==='challenge'?.62:1)*(currentWorld!==-1&&room>=10?Math.max(.65,.85-.02*(room-10)):1)*(roomType==='survival'?Math.max(.48,1-roomTime/roomObjective.duration*.52):roomType==='challenge'?Math.max(.58,1-(roomObjective.kills||0)/Math.max(1,roomObjective.target)*.28):1))
  }
}


// Return true if the objective ended this frame.
function updateObjectives(dt){
  if(((['defense','survival'].includes(roomType)&&((roomType==='defense')?defenseShip:true)))){
    if(roomTime>=roomObjective.duration){completeObjectiveRoom();return true;}
    if(state!=='playing')return true;
  }
  if(roomType==='escort'&&defenseShip&&escortRoute){
    const target=escortRoute.points[escortRoute.index];
    if(target){
      const dx=target.x-defenseShip.x,dy=target.y-defenseShip.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,escortRoute.speed*dt);
      defenseShip.x+=dx/d*step;
      defenseShip.y+=dy/d*step;
      if(d<5){
        escortRoute.index++;
        if(escortRoute.index>=escortRoute.points.length){completeObjectiveRoom();return true;}
        sfx('objective');
        notify(`ESCORT WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length} SECURED`);
      }
    }
  }
  if(roomType==='multiObjective'&&objectiveNodes.length){
    for(const node of objectiveNodes){
      if(node.captured)continue;
      const contested=enemies.some(e=>e.hp>0&&dist(e,node)<58);
      if(!contested&&dist(player,node)<68){
        node.progress+=dt;
        // Frame fractions can leave the timer just short at exactly three seconds.
        if(node.progress>=roomObjective.duration-1e-9){
          node.progress=roomObjective.duration;
          node.captured=true;
          sfx('objective');
          roomObjective.kills=(roomObjective.kills||0)+1;
          addEnergy(5);
          burst(node.x,node.y,node.color,18);
          notify(`BEACON ${node.label} CAPTURED · ${roomObjective.kills}/3`);
        }
      }else node.progress=Math.max(0,node.progress-dt*.5);
    }
    if(objectiveNodes.every(n=>n.captured)){completeObjectiveRoom();return true;}
  }
  if(roomType==='lockdown'&&keyNodes.length){
    for(const key of keyNodes){
      if(!key.collected&&dist(player,key)<key.r+player.r+4){
        key.collected=true;
        sfx('key_pickup');
        roomObjective.kills=(roomObjective.kills||0)+1;
        addEnergy(4);
        burst(key.x,key.y,'#ffe38a',12);
        notify(`ACCESS KEY ${key.index}/3 RECOVERED`);
      }
    }
    if(keyNodes.every(k=>k.collected)){completeObjectiveRoom();return true;}
  }
  if(roomType==='cargo'&&cargoRoute){
    if(!cargoRoute.picked&&Math.hypot(player.x-cargoRoute.from.x,player.y-cargoRoute.from.y)<32){
      cargoRoute.picked=true;
      sfx('latch');
      notify(`CARGO ${cargoRoute.delivered+1}/${cargoRoute.total} SECURED · DELIVER TO SHIP ${cargoRoute.toLabel}`);
    }
    if(cargoRoute.picked&&Math.hypot(player.x-cargoRoute.to.x,player.y-cargoRoute.to.y)<34){
      cargoRoute.delivered++;
      sfx('objective');
      if(cargoRoute.delivered>=cargoRoute.total){completeObjectiveRoom();return true;}
      const delivered=cargoRoute.delivered,total=cargoRoute.total;
      cargoRoute=createCargoRoute(delivered,total);
      notify(`DELIVERY ${cargoRoute.delivered}/${cargoRoute.total} COMPLETE · PICK UP AT SHIP ${cargoRoute.fromLabel}`);
    }
  }
}


function updatePassiveAttacks(dt){
  if(core?.id==='remielle'){
    featherTraps=featherTraps.filter(feather=>feather&&typeof feather==='object');
    for(const feather of featherTraps){
      if(feather.hit||feather.life<=0)continue;
      if(feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38)){
        feather.launchElapsed=(feather.launchElapsed||0)+dt;
        const launchT=Math.min(1,feather.launchElapsed/(feather.launchDuration||.38)),launchEase=1-Math.pow(1-launchT,3);
        feather.x=feather.originX+(feather.destinationX-feather.originX)*launchEase;
        feather.y=feather.originY+(feather.destinationY-feather.originY)*launchEase;
        if(launchT>=1){
          feather.x=feather.destinationX;
          feather.y=feather.destinationY;
          burst(feather.x,feather.y,'#ffd8f0',5);
          sfx('finale_land');
        }
      }else feather.age=(feather.age||0)+dt;
      if(feather.crystalZone&&!feather.homing&&feather.launchElapsed>=(feather.launchDuration||.38)){
        feather.zoneAge=(feather.zoneAge||0)+dt;
        feather.zoneTick=(feather.zoneTick??.5)-dt;
        feather.waveTimer=(feather.waveTimer??.72)-dt;
        feather.waveRings=feather.waveRings||[];
        if(feather.waveTimer<=0){feather.waveTimer+=.72;feather.waveRings.push({radius:10,life:.48,maxLife:.48,hitIds:[]});}
        for(const wave of feather.waveRings){
          wave.radius+=220*dt;
          wave.life-=dt;
          for(const e of enemies){
            if(e.hp>0&&!wave.hitIds.includes(e.id)&&Math.abs(dist(feather,e)-wave.radius)<=Math.max(9,e.r*.45)){
              wave.hitIds.push(e.id);
              applyDamage(e,feather.damage*.12,core.color,false,'LIGHT CRYSTAL WAVE');
              e.lightCrystalWaveDotTimer=Math.max(e.lightCrystalWaveDotTimer||0,1.5);
              e.lightCrystalWaveDotDps=Math.max(e.lightCrystalWaveDotDps||0,feather.damage*.12);
              e.lightCrystalWaveDotTick=.5;
              burst(e.x,e.y,'#ffd8f0',3);
            }
          }
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&!wave.hitCore&&Math.abs(dist(feather,blackHole)-wave.radius)<=Math.max(9,blackHole.r*.45)){wave.hitCore=true;applyDamage(blackHole,feather.damage*.12,core.color,false,'LIGHT CRYSTAL WAVE');}
        }
        feather.waveRings=feather.waveRings.filter(w=>w.life>0);
        if(feather.zoneTick<=0){
          feather.zoneTick+=.5;
          for(const e of enemies){
            if(e.hp>0&&dist(feather,e)<=feather.zoneRadius+e.r){applyDamage(e,feather.damage*.22,core.color,false,'LIGHT CRYSTAL');burst(e.x,e.y,'#ffd8f0',2);}
          }
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(feather,blackHole)<=feather.zoneRadius+blackHole.r)applyDamage(blackHole,feather.damage*.22,core.color,false,'LIGHT CRYSTAL');
        }
        if(feather.zoneAge>=3){
          feather.homing=true;
          feather.crystalZone=false;
          feather.targetedOnCast=false;
        }
      }else if(!feather.homing&&feather.age>=3)feather.homing=true;

      if(feather.homing&&!feather.hit){
        const target=advanceCrystalFlight(feather,dt,enemies,blackHole,getPriorityTarget);
        if(target){
          applyDamage(target,feather.damage,core.color,false,'HOMING FEATHER');
          applyLumineBuildup(target,1);
          burst(target.x,target.y,'#ffd8f0',7);
          sfx('crystal_strike',(target.x-player.x)/CORE_TARGET_RANGE);
          feather.hit=true;
          feather.life=0;
        }
      }else if(!feather.homing&&!feather.crystalZone&&feather.age<3)feather.life=8-feather.age;
    }
    featherTraps=featherTraps.filter(f=>!f.hit&&f.life>0);
  }else featherTraps=[];
  if((player.autoMissiles||0)>0){
    player.autoMissileTimer=(player.autoMissileTimer??4)-dt;
    if(player.autoMissileTimer<=0){
      const rank=player.autoMissiles;
      player.autoMissileTimer=(rank===1?5:rank===2?3.8:2.8)*cooldownFactor();
      const target=getPriorityTarget(player,Infinity);
      if(target){
        skillMissiles.push({x:player.x,y:player.y,vx:0,vy:0,speed:300+rank*25,damage:player.damage*(.7+rank*.12),life:4.5,targetId:target.id??'core',targetCore:target===blackHole,color:'#d2a0ff',r:4,autoSalvo:true});
        burst(player.x,player.y,'#d2a0ff',5);
      }
    }
  }
  if(player.pulseAura){
    player.pulseTimer=(player.pulseTimer||0)-dt;
    if(player.pulseTimer<=0){
      player.pulseTimer=2.25;
      const radius=player.pulseAura;
      burst(player.x,player.y,core?.color||'#c29aff',14);
      ultFx.push({x:player.x,y:player.y,r:radius,life:.28,max:.28,color:core?.color||'#c29aff'});
      for(const e of enemies){
        if(e.hp>0&&dist(player,e)<radius)applyDamage(e,player.damage*.38,core?.color||'#c29aff',false,'PULSE');
      }
      if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,player.damage*.25,core?.color||'#c29aff',false,'PULSE');
    }
  }
  if(player.lightField>0){
    player.lightFieldTimer=(player.lightFieldTimer||0)-dt;
    if(player.lightFieldTimer<=0){
      player.lightFieldTimer=.30;
      const rank=player.lightField,radius=82+rank*20,dot=player.damage*(.24+rank*.09);
      for(const e of enemies){if(e.hp>0&&dist(player,e)<=radius+e.r)applyDamage(e,dot,'#fff0a8',false,'LIGHT FIELD');}
      if(Math.random()<.65)burst(player.x+rand(-radius*.65,radius*.65),player.y+rand(-radius*.65,radius*.65),'#fff0a8',1);
    }
  }
  if(core?.id==='vengeance'){
    if((player.bloodlettingTimer||0)>0){
      player.bloodlettingTimer=Math.max(0,player.bloodlettingTimer-dt);
      if(player.bloodlettingTimer===0){player.skillActive=0;notify('CRIMSON SURGE ENDED');updateUI();}
    }
    tickCrimsonShields(dt);
  }
  if(player.inv>0)player.inv-=dt;
  if(player.contactInv>0)player.contactInv=Math.max(0,player.contactInv-dt);
  if(dash>0){
    dash-=dt;
    const trail=dashTrails[dashTrails.length-1];
    if(trail?.active){trail.x=player.x;trail.y=player.y;trail.life=.22;if(dash<=0)trail.active=false;}
  }
  for(const trail of dashTrails)if(!trail.active)trail.life-=dt;
  compactEffectsByLife(dashTrails);
  if(dashCooldown>0)dashCooldown=Math.max(0,dashCooldown-dt);
  if(player&&dashCooldown<=0&&(player.dashCharges||0)<dashChargeCapacity()){
    player.dashCharges=(player.dashCharges||0)+1;
    if(player.dashCharges<dashChargeCapacity())dashCooldown=dashCooldownDuration();
  }
  if(shootCd>0)shootCd-=dt;
  if(shootCd<=0&&trainingAction("attack"))shoot();
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0){$('toast').classList.remove('show');toastPriority=0}}
  if(player.ultHaste>0)player.ultHaste=Math.max(0,player.ultHaste-dt);
  for(const fx of ultFx)fx.life-=dt;
  compactEffectsByLife(ultFx);
}


function updatePilotMovement(dt){
  const haste=core?.id==='remielle'&&(player.skillActive||0)>0?1.25:1;
  const roaming=roamingSector();
  const remaining=movement.touch?movement.updateTouch(player):Infinity;
  const step=movement.flight.move(player,movement.x,movement.y,player.speed*haste,dt,{
    coreId:core?.id,
    dash:dash>0,
    distance:remaining<=2?0:remaining,
    blocked:roomType==='lockdown'?mazeBlocked:null,
    bounds:roaming?null:{left:12,right:W-12,top:12,bottom:H-12}
  });
  if(core.id==='flash'&&player.ascension>=5)
    player.charge=Math.min(100,(player.charge||0)+step*(player.path==='Stormrunner'?.5:.25));
  if(roaming){
    followCore(dt);
    // Return outpaced patrols ahead of the pilot. No kills, loot, healing or
    // new identities. Guardians and ships assaulting an objective stay put.
    if(!defenseShip){
      const margin=Math.min(W,H)*.65;
      for(const e of enemies){
        if(e.hp<=0||(!survival&&e.isMiniBoss)||e.guardianMinion)continue;
        if(e.x < -margin||e.x>W+margin||e.y < -margin||e.y>H+margin){
          Object.assign(e,enemyApproach());
          e.telegraph=e.chargeTime=e.chargeWindup=0;
          if(e.salvo)e.salvo=null;
          if(e.impact)e.impact=null;
          e.cd=Math.max(.65,e.cd||0);
        }
      }
    }
  }
  return step;
}


function updateHazardsAndDrops(dt){
  // Environmental hazards are indestructible and become more frequent in later worlds; cargo routes are especially exposed.
  const hazardTier=Math.max(0,currentWorld)+Math.max(0,Math.floor((room-1)/4));
  if(hazardHitCooldown>0)hazardHitCooldown=Math.max(0,hazardHitCooldown-dt);
  if(!drill&&!survival&&!blackHole?.hollowSun&&hazardTier>=1){
    hazardSpawnTimer-=dt;
    const hazardInterval=Math.max(1.25,4.6-hazardTier*.42-(roomType==='cargo'?1.05:0));
    if(hazardSpawnTimer<=0){
      hazardSpawnTimer=rand(hazardInterval*.72,hazardInterval*1.28);
      const edge=Math.floor(Math.random()*4),margin=28;
      let hx,hy;
      if(edge===0){hx=rand(0,W);hy=-margin}else if(edge===1){hx=W+margin;hy=rand(0,H)}else if(edge===2){hx=rand(0,W);hy=H+margin}else{hx=-margin;hy=rand(0,H)}
      const tx=rand(W*.12,W*.88),ty=rand(H*.12,H*.88),angle=Math.atan2(ty-hy,tx-hx)+rand(-.28,.28),speed=105+hazardTier*11+rand(0,40);
      environmentHazards.push({x:hx,y:hy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:rand(9,15)+Math.min(5,hazardTier),kind:Math.random()<.52?'comet':'debris',spin:rand(-3,3),angle:rand(0,Math.PI*2),life:10,color:Math.random()<.5?'#ff9b73':'#9eb8d6'});
    }
  }
  for(const h of environmentHazards){
    h.x+=h.vx*dt;
    h.y+=h.vy*dt;
    h.angle+=h.spin*dt;
    h.life-=dt;
    if(hazardHitCooldown<=0&&Math.hypot(player.x-h.x,player.y-h.y)<player.r+h.r+2){
      const rawDamage=Math.max(10,Math.round(player.maxHp*(roomType==='cargo'?.19:.15)));
      hazardHitCooldown=.85;
      damagePlayer(rawDamage,false);
      burst(h.x,h.y,'#ffb17a',9);
      notify(`ENVIRONMENTAL IMPACT · ${rawDamage} DAMAGE`);
      if(player.hp<=0)break;
    }
  }
  environmentHazards=environmentHazards.filter(h=>h.life>0&&h.x>-70&&h.x<W+70&&h.y>-70&&h.y<H+70);
  if(Math.random()<.8)coreTrail();
  for(const orb of xpDrops){
    orb.pulse+=dt*5;
    orb.life-=dt;
    if(orb.medkit){
      if(dist(player,orb)<player.r+orb.r+5){
        restoreHull(Math.ceil(player.maxHp*.06));orb.life=0;
        burst(orb.x,orb.y,'#66ffd5',7);sfx('xp');
      }
      continue;
    }
    attractXP(orb,player,dist(player,orb),dt);
    if(dist(player,orb)<player.r+orb.r+4){
      sfx('xp');
      gainXP(orb.value);
      orb.life=0;
      burst(orb.x,orb.y,'#ff79b8',4);
      if(state==='levelup'||state==='levelupIntro')break;
    }
  }
  compactEffectsByLife(xpDrops);
}


function applyFrostArrow(e,b){
  if(core?.id==='frost'&&player?.voidWeaponPassive==='stillpoint'&&(e.frozen||0)>0&&!b.fromVoidWeapon){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const shatterDamage=player.damage*([1,1.25,1.5,1.75,2][rank-1]);
    applyDamage(e,shatterDamage,'#e8fdff',false,'GLACIAL SHATTER');
    skillFx.push({type:'frostPulse',x:e.x,y:e.y,life:.32,max:.32,radius:(e.r||10)+35,color:'#8cecff'});
    burst(e.x,e.y,'#e8fdff',12);
    const chill=[1,1,2,2,3][rank-1];
    for(const nearby of enemies){
      if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=(e.r||10)+45){
        nearby.frostStacks=(nearby.frostStacks||0)+chill;
        nearby.slow=Math.max(nearby.slow||0,1.5);
        if(nearby.frostStacks>=5){nearby.frostStacks=0;nearby.frozen=Math.max(nearby.frozen||0,1.25);}
      }
    }
    if(blackHole&&blackHole!==e&&!blackHole.inactive&&blackHole.hp>0&&dist(e,blackHole)<=(e.r||10)+45){
      blackHole.frostStacks=(blackHole.frostStacks||0)+chill;
      blackHole.slow=Math.max(blackHole.slow||0,1.5);
      if(blackHole.frostStacks>=5){blackHole.frostStacks=0;blackHole.frozen=Math.max(blackHole.frozen||0,1.25);}
    }
  }
  if(arrowChill(e)){notify('FROZEN · '+(e===blackHole?'SINGULARITY':e.type.toUpperCase()));burst(e.x,e.y,'#c9f8ff',10)}else burst(e.x,e.y,'#8cecff',5);
}

function updatePlayerShots(dt,bh){
  for(const beam of lasers){
    beam.life-=dt;
    beam.tickTimer-=dt;
    while(beam.ticks>0&&beam.tickTimer<=0){
      const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;
      const beamHits=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&e!==beam.fromEnemy&&pointSegmentDistance(e.x,e.y,beam.x,beam.y,x2,y2)<=e.r+beam.hitRadius).sort((a,b)=>((a.x-beam.x)*beam.vx+(a.y-beam.y)*beam.vy)-((b.x-beam.x)*beam.vx+(b.y-beam.y)*beam.vy));
      player.novaLaserCritBonus=core?.id==='nova'?beamHits.length*.12:0;
      let pierceIndex=0;
      for(const e of beamHits){
        if(e.hp>0){
          const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
          const lineBonus=player?.voidWeaponPassive==='eventide-array'&&!beam.isSideCannon?(beam.voidWeaponEnhanced?1+4*([.12,.15,.18,.21,.24][rank-1]):1+Math.min(4,pierceIndex)*([.12,.15,.18,.21,.24][rank-1])):1;
          applyDamage(e,beam.damage*lineBonus,beam.color,true,beam.voidWeaponEnhanced?'EVENTIDE ARRAY · AETHER':'AETHER',false,beam);
          pierceIndex++;
          if(!beam.ricochetChecked&&(beam.ricochetsLeft??(player.ricochet||0))>0){
            beam.ricochetChecked=true;
            const next=enemies.filter(o=>o!==e&&o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(e,a)-dist(e,b))[0];
            if(next){
              const ra=Math.atan2(next.y-e.y,next.x-e.x),vx=Math.cos(ra),vy=Math.sin(ra),length=dist(e,next)+next.r+8;
              lasers.push({
                x:e.x,
                y:e.y,
                angle:ra,
                vx,
                vy,
                length,
                damage:beam.damage*.65,
                color:beam.color,
                life:.13,
                maxLife:.13,
                ticks:1,
                tickTimer:0,
                hitRadius:beam.hitRadius,
                ricochetsLeft:(beam.ricochetsLeft??(player.ricochet||0))-1,
                ricochetChecked:false,
                isRicochet:true,
                fromEnemy:e
              });
              burst(e.x,e.y,beam.color,4)
            }
          }
          if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);
          if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,beam.damage);
          if(element?.name==='VOID')applyDamage(e,2,element.color,true,'VOID');
        }
      }
      if(!bh.inactive&&pointSegmentDistance(bh.x,bh.y,beam.x,beam.y,x2,y2)<=bh.r+beam.hitRadius)applyDamage(bh,beam.damage,beam.color,true,'AETHER');
      player.novaLaserCritBonus=0;
      beam.ticks--;
      beam.tickTimer+=.065;
    }
  }
  compactEffectsByLife(lasers);
  if(bullets.length){
    const projectileCollisionCellSize=128,projectileCollisionGrid=new Map();
    let maxProjectileRadius=0;
    for(const projectile of bullets){if(Number.isFinite(projectile.r))maxProjectileRadius=Math.max(maxProjectileRadius,projectile.r);}
    for(const enemy of enemies){
      if(enemy.hp<=0||enemy.delusion>0)continue;
      const reach=(enemy.r||0)+maxProjectileRadius,minX=Math.floor((enemy.x-reach)/projectileCollisionCellSize),maxX=Math.floor((enemy.x+reach)/projectileCollisionCellSize),minY=Math.floor((enemy.y-reach)/projectileCollisionCellSize),maxY=Math.floor((enemy.y+reach)/projectileCollisionCellSize);
      for(let gx=minX;gx<=maxX;gx++){
        for(let gy=minY;gy<=maxY;gy++){
          const key=gx+','+gy;
          let bucket=projectileCollisionGrid.get(key);
          if(!bucket){bucket=[];projectileCollisionGrid.set(key,bucket);}
          bucket.push(enemy);
        }
      }
    }
    for(let b of bullets){
      const barrage=b.fromVoidWeapon&&b.type==='voidWeaponFireball';
      let travel=dt;
      if(barrage)travel=guideCinderFireball(b,dt,enemies,bh);
      else if(b.vengeanceBonusProjectile||(player?.homingProjectiles||0)>0){
        if(!Object.prototype.hasOwnProperty.call(b,'homingTargetLocked')){
          b.homingTargetLocked=true;
          b.homingTarget=getPriorityTarget(player,CORE_TARGET_RANGE,b.hitEnemies||[])||null;
          b.homingTargetLost=false;
        }
        const homingTarget=b.homingTarget;
        if(homingTarget&&!b.homingTargetLost){
          if(homingTarget.hp<=0||homingTarget.inactive||homingTarget.delusion>0){b.homingTargetLost=true;b.homingTarget=null;}else{
            const speed=Math.hypot(b.vx,b.vy)||player.shotSpeed||300,currentAngle=Math.atan2(b.vy,b.vx),targetAngle=Math.atan2(homingTarget.y-b.y,homingTarget.x-b.x),delta=Math.atan2(Math.sin(targetAngle-currentAngle),Math.cos(targetAngle-currentAngle)),turn=Math.max(-5.5*dt,Math.min(5.5*dt,delta)),angle=currentAngle+turn;
            b.vx=Math.cos(angle)*speed;
            b.vy=Math.sin(angle)*speed;
          }
        }
      }
      if(Number.isFinite(b.rangeLeft)){
        if(b.rangeLeft<=0){b.life=0;continue;}
        const speed=Math.hypot(b.vx,b.vy)||1;
        travel=Math.min(travel,b.rangeLeft/speed);
        b.rangeLeft=Math.max(0,b.rangeLeft-speed*travel);
      }
      b.x+=b.vx*travel;
      b.y+=b.vy*travel;
      b.life-=dt;
      // A bystander cannot intercept a locked fireball or claim a lost lock.
      if(barrage&&!b.homingTarget)continue;
      const bulletCellKey=Math.floor(b.x/projectileCollisionCellSize)+','+Math.floor(b.y/projectileCollisionCellSize);
      const collisionCandidates=projectileCollisionGrid.get(bulletCellKey)||[];
      for(let e of collisionCandidates){
        if(barrage&&e!==b.homingTarget)continue;
        if(e.hp>0&&!(b.hitEnemies||[]).includes(e)&&dist(b,e)<e.r+b.r){
          (b.hitEnemies||(b.hitEnemies=[])).push(e);
          if(player?.homingProjectiles&&b.pierce>0)b.homingTarget=null;
          if(core?.id==='elemental'&&b.prismElement){
            const boosted=(player.elementalEmpowerTimer||0)>0;
            applyElementalStrike(e,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);
            applyElementalAutoSplash(e,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));
          }else{
            if(b.fromVoidWeapon){
              applyDamage(e,b.damage,b.color,true,'INFERNAL BARRAGE',false,b);
              e.burn=Math.max(e.burn||0,2.6);
              e.burnDps=Math.max(e.burnDps||0,Math.max(8,(player.damage||10)*.45)*(player.burnMult||1));
              e.burnFx=0;
              e.burnTick=0;
              e.burnPending=0;
              const splashRadius=62;
              for(const nearby of enemies){
                if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=splashRadius){
                  applyDamage(nearby,b.damage*.45,'#ff9c65',false,'INFERNAL BARRAGE SPLASH');
                  nearby.burn=Math.max(nearby.burn||0,2);
                  nearby.burnDps=Math.max(nearby.burnDps||0,(player.damage||10)*.24);
                  nearby.burnFx=0;
                }
              }
              burst(e.x,e.y,'#ff5a36',9);
            }else{
              if(b.type==='aether')player.novaLaserCritBonus=(b.aetherPierceCount||0)*.12;
              applyDamage(e,b.damage,b.color,true,b.type==='aether'?'AETHER':b.vengeanceBlade?'CRIMSON REAVER':'',(!!b.forceCrit||(core?.id==='frost'&&(player?.frostEmpowerTimer||0)>0)),b);
              if(core?.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon)burningFireball(e);
              if(b.frostEmpowered)shatterCrystalArrow(e,b);
              if(b.type==='aether'){
                player.novaLaserCritBonus=0;
                b.aetherPierceCount=(b.aetherPierceCount||0)+1;
                if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);
              }
            }
            if(b.vengeanceBlade){
              crimsonBladeHit(e);
              if(!b.vengeanceBonusProjectile){
                player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;
                if(player.vengeanceAutoHitCount>=2){
                  player.vengeanceAutoHitCount=0;
                  const bonusTarget=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);
                  if(bonusTarget){
                    const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;
                    for(let shot=0;shot<bonusCount;shot++){
                      const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;
                      bullets.push({
                        x:originX,
                        y:originY,
                        vx:Math.cos(angle)*player.shotSpeed*.9,
                        vy:Math.sin(angle)*player.shotSpeed*.9,
                        r:2.5,
                        life:2,
                        rangeLeft:CORE_TARGET_RANGE*1.5,
                        damage:player.damage*.75,
                        color:'#ff304f',
                        type:'crimson',
                        pierce:1,
                        hitEnemies:[],
                        vengeanceBlade:true,
                        vengeanceBonusProjectile:true,
                        homingTarget:bonusTarget,
                        homingTargetLocked:true,
                        homingTargetLost:false
                      });
                    }
                  }
                }
              }
              burst(e.x,e.y,'#ff304f',10);
              burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);
              const impact={type:'vengeanceCrescentImpact',x:e.x,y:e.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(24,e.r*1.9),color:'#ff304f'};
              skillFx.push(impact);
              for(const nearby of enemies){
                if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=108&&!(b.hitEnemies||[]).includes(nearby)){
                  (b.hitEnemies||(b.hitEnemies=[])).push(nearby);
                  (impact.cleaves??=[]).push({dx:nearby.x-e.x,dy:nearby.y-e.y});
                  applyBladeBleed(nearby,1);
                  applyDamage(nearby,b.damage*.55,'#ff526b',true,'CRIMSON REAVER CLEAVE');
                  burst(nearby.x,nearby.y,'#ff526b',5);
                }
              }
            }
            if(b.elementalSummon&&b.sourceCore==='ember'){e.burn=Math.max(e.burn||0,3);e.burnDps=Math.max(e.burnDps||0,b.damage*.22);burst(e.x,e.y,'#ff4b2e',5);}
            if(b.elementalSummon&&b.sourceCore==='frost'){
              e.frostStacks=(e.frostStacks||0)+1;
              e.slow=Math.max(e.slow||0,1.8);
              if(e.frostStacks>=5){
                e.frostStacks=0;
                e.frozen=Math.max(e.frozen||0,1.15);
                applyDamage(e,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');
                burst(e.x,e.y,'#e8fdff',9);
              }else burst(e.x,e.y,'#8cecff',4);
            }
          }
          if(b.natureDroneVine){
            e.vineBound=Math.max(e.vineBound||0,2);
            skillFx.push({type:'natureVine',x:b.x,y:b.y,tx:e.x,ty:e.y,life:.22,max:.22});
            skillFx.push({type:'vineImpact',x:e.x,y:e.y,life:.28,max:.28,radius:e.r+10});
            burst(e.x,e.y,'#70e58a',5);
          }
          if((b.ricochetsLeft??(player.ricochet||0))>0){
            const remainingBounces=(b.ricochetsLeft??(player.ricochet||0))-1;
            const next=enemies.filter(o=>o!==e&&o.hp>0&&!(o.delusion>0)&&!(b.hitEnemies||[]).includes(o)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,c)=>dist(e,a)-dist(e,c))[0];
            if(next){
              const ra=Math.atan2(next.y-e.y,next.x-e.x);
              bullets.push({
                x:e.x,
                y:e.y,
                vx:Math.cos(ra)*Math.max(250,player.shotSpeed*1.25),
                vy:Math.sin(ra)*Math.max(250,player.shotSpeed*1.25),
                r:b.r,
                damage:b.damage*.65,
                color:b.color,
                type:b.type,
                life:1.25,
                rangeLeft:Math.min(RICOCHET_LINK_RANGE,dist(e,next)+next.r+8),
                pierce:0,
                hitEnemies:[e],
                ricochetsLeft:remainingBounces,
                isRicochet:true,
                homingTarget:player?.homingProjectiles?next:null,
                homingTargetLocked:!!player?.homingProjectiles,
                homingTargetLost:false
              });
              burst(e.x,e.y,b.color,4)
            }
          }
          if((b.pierce||0)>0)b.pierce--;else b.life=0;
          if(core?.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon){
            ignite(e,Math.max(8,player.damage*.60));
          }else if(core?.id==='ember'||element?.name==='FIRE'){
            e.burn=Math.max(e.burn||0,core?.id==='ember'?2.4:2.1);
            e.burnDps=Math.max(e.burnDps||0,(core?.id==='ember'?8:10)*(player.burnMult||1));
            e.burnFx=0;
            e.burnTick=0;
            e.burnPending=0;
          }
          if(element?.name==='FROST'||core?.id==='frost'){
            applyFrostArrow(e,b);
          }
          skillFx.push({type:'autoAttackImpact',x:e.x,y:e.y,life:.22,max:.22,radius:Math.max(10,(e.r||8)+5),color:b.color||'#8cecff'});
          burst(e.x,e.y,b.color||'#8cecff',5);
          if(core?.id==='remielle')applyLumineBuildup(e);
          if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,b.damage);
          if(element?.name==='VOID'){applyDamage(e,2,element.color,true,'VOID');}
          burst(b.x,b.y,b.color,3);
          break
        }
      }
      if(b.life>0&&(!barrage||b.homingTarget===bh)&&!bh.inactive&&!b.hitEnemies?.includes(bh)&&dist(b,bh)<bh.r+b.r+2){
        if(core?.id==='elemental'&&b.prismElement){
          const boosted=(player.elementalEmpowerTimer||0)>0;
          applyElementalStrike(bh,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);
          applyElementalAutoSplash(bh,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));
        }else{
          applyDamage(bh,b.damage,b.color,true,b.fromVoidWeapon?'INFERNAL BARRAGE':b.vengeanceBlade?'CRIMSON REAVER':'',!!b.forceCrit,b);
          if(b.frostEmpowered)shatterCrystalArrow(bh,b);
          if(core?.id==='frost'&&b.type==='ice')applyFrostArrow(bh,b);
          if(core.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon){
            burningFireball(bh);
            ignite(bh,Math.max(8,player.damage*.60));
          }
        }
        if(b.vengeanceBlade){
          crimsonBladeHit(bh);
          if(!b.vengeanceBonusProjectile){
            player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;
            if(player.vengeanceAutoHitCount>=2){
              player.vengeanceAutoHitCount=0;
              const bonusTarget=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);
              if(bonusTarget){
                const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;
                for(let shot=0;shot<bonusCount;shot++){
                  const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;
                  bullets.push({
                    x:originX,
                    y:originY,
                    vx:Math.cos(angle)*player.shotSpeed*.9,
                    vy:Math.sin(angle)*player.shotSpeed*.9,
                    r:2.5,
                    life:2,
                    rangeLeft:CORE_TARGET_RANGE*1.5,
                    damage:player.damage*.75,
                    color:'#ff304f',
                    type:'crimson',
                    pierce:1,
                    hitEnemies:[],
                    vengeanceBlade:true,
                    vengeanceBonusProjectile:true,
                    homingTarget:bonusTarget,
                    homingTargetLocked:true,
                    homingTargetLost:false
                  });
                }
              }
            }
          }
          burst(bh.x,bh.y,'#ff304f',12);
          burst(bh.x+rand(-5,5),bh.y+rand(-5,5),'#ffd3dc',4);
          skillFx.push({type:'vengeanceCrescentImpact',x:bh.x,y:bh.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(28,bh.r*.7),color:'#ff304f'});
        }
        if(b.elementalSummon&&b.sourceCore==='ember'){
          bh.burn=Math.max(bh.burn||0,3);
          bh.burnDps=Math.max(bh.burnDps||0,b.damage*.22);
          burst(bh.x,bh.y,'#ff4b2e',5);
        }
        if(b.elementalSummon&&b.sourceCore==='frost'){
          bh.frostStacks=(bh.frostStacks||0)+1;
          bh.slow=Math.max(bh.slow||0,1.8);
          if(bh.frostStacks>=5){
            bh.frostStacks=0;
            bh.frozen=Math.max(bh.frozen||0,1.15);
            applyDamage(bh,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');
            burst(bh.x,bh.y,'#e8fdff',9);
          }else burst(bh.x,bh.y,'#8cecff',4);
        }
        skillFx.push({type:'autoAttackImpact',x:bh.x,y:bh.y,life:.22,max:.22,radius:Math.max(14,(bh.r||12)*.45),color:b.color||'#8cecff'});
        burst(bh.x,bh.y,b.color||'#8cecff',6);
        if(core?.id==='remielle')applyLumineBuildup(bh);
        b.life=0;
        burst(b.x,b.y,b.color,3)
      }
    }
    for(const b of bullets){
      if((b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10)&&!b.despawnFx){
        b.despawnFx=true;
        skillFx.push({type:'autoProjectileFade',x:b.x,y:b.y,angle:Math.atan2(b.vy,b.vx),life:.22,max:.22,color:b.color||'#8cecff',shape:b.type||'default'});
      }
    }
    bullets=bullets.filter(b=>b.life>0&&b.x>-10&&b.x<W+10&&b.y>-10&&b.y<H+10);

  }
}


// A failed defense or completed wave stops the simulation for this frame.
function updateEnemyFleet(dt){
  const volley=survival?survivalVolley(survival.wave):null;
  const fireStep=dt*(volley?.tempo??1);
  const shotSpeed=volley?.speed??1;
  // Wardens only need the grid on a shield pulse.
  const wardenAuraCellSize=112;
  const wardenAuraGrid=enemies.some(e=>e.role==='warden'&&e.hp>0&&e.shieldPulse<=dt)?new Map():null;
  if(wardenAuraGrid)for(const enemy of enemies){
    if(enemy.hp<=0)continue;
    const gx=Math.floor(enemy.x/wardenAuraCellSize),gy=Math.floor(enemy.y/wardenAuraCellSize),key=gx+','+gy;
    let bucket=wardenAuraGrid.get(key);
    if(!bucket){bucket=[];wardenAuraGrid.set(key,bucket);}
    bucket.push(enemy);
  }
  for(let e of enemies){
    if(e.wardTime>0)e.wardTime=Math.max(0,e.wardTime-dt);
    if(e.impact)stepImpact(e,dt);
    if(e.contactSwing>0)e.contactSwing=Math.max(0,e.contactSwing-dt);
    if(e.rooted>0)e.rooted=Math.max(0,e.rooted-dt);
    if(e.hp<=0)continue;
    if(e.isMiniBoss&&!survival){
      e.minionTimer=(e.minionTimer??2.2)-dt;
      if(e.minionTimer<=0){
        e.minionTimer=4.2;
        if(enemies.filter(m=>m.hp>0&&m.guardianMinion).length<8){
          spawnBossMinion('mini');
          burst(e.x,e.y,e.color||'#a8f6ff',12);
          skillFx.push({type:'bossSummonPulse',x:e.x,y:e.y,life:.55,max:.55,radius:42,color:e.color||'#a8f6ff'});
          sfx('portal');
          notify('MINIBOSS · CORE WARDENS SUMMONED');
        }
      }
      if(!e.shieldTriggered&&e.hp<=e.maxHp*.55){
        e.shieldTriggered=true;
        e.shieldMax=Math.round(e.maxHp*.40);
        e.shieldHp=e.shieldMax;
        e.shieldPulse=0;
        burst(e.x,e.y,'#a8f6ff',32);
        skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.8,max:.8,radius:62,color:e.color||'#a8f6ff'});
        sfx('aegis_up');
        notify('MINIBOSS AEGIS · 40% SHIELD ACTIVE');
      }
      if(e.shieldTriggered&&(e.shieldHp||0)<=0&&e.hp>0){
        e.shieldCooldown=(e.shieldCooldown??rand(8,12))-dt;
        if(e.shieldCooldown<=0&&e.shieldRecasts<2){
          e.shieldRecasts=(e.shieldRecasts||0)+1;
          e.shieldMax=Math.round(e.maxHp*(e.shieldRecasts===1?.24:.18));
          e.shieldHp=e.shieldMax;
          e.shieldPulse=0;
          e.shieldCooldown=rand(9,13);
          burst(e.x,e.y,e.color||'#a8f6ff',24);
          skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.75,max:.75,radius:68,color:e.color||'#a8f6ff'});
          sfx('aegis_up');
          notify(`MINIBOSS AEGIS · ${Math.round(e.shieldMax/e.maxHp*100)}% SHIELD REACTIVATED`);
        }
      }
      if((e.shieldHp||0)>0)e.shieldPulse=(e.shieldPulse||0)+dt*5;
    }
    if(e.novaVuln>0)e.novaVuln=Math.max(0,e.novaVuln-dt);
    if(e.lumineTimer>0){e.lumineTimer=Math.max(0,e.lumineTimer-dt);if(e.lumineTimer===0)e.lumineStacks=0;}
    tickVoidBurst(e,dt);
    if((e.lightCrystalWaveDotTimer||0)>0){
      e.lightCrystalWaveDotTimer=Math.max(0,e.lightCrystalWaveDotTimer-dt);
      e.lightCrystalWaveDotTick=(e.lightCrystalWaveDotTick??.5)-dt;
      if(e.lightCrystalWaveDotTick<=0){
        e.lightCrystalWaveDotTick+=.5;
        applyDamage(e,(e.lightCrystalWaveDotDps||0)*.5,'#ffb9e9',false,'CRYSTAL WAVE DOT');
      }
    }
    if(e.elementalEffects)updateElementalEffects(e,dt);
    if(e.bleedDuration>0)tickBladeBleed(e,dt);
    if(e.burn>0)tickEnemyBurn(e,dt);
    if(e.vineBound>0)e.vineBound=Math.max(0,e.vineBound-dt);
    if(e.slow>0)e.slow=Math.max(0,e.slow-dt);
    if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);
    if(e.stunned>0)e.stunned=Math.max(0,e.stunned-dt);
    const liveNatureDrones=core?.id==='nature'?natureDrones.filter(d=>d.hp>0):[];
    if(e.natureTargetDroneId===undefined&&liveNatureDrones.length&&Math.random()<.48)e.natureTargetDroneId=liveNatureDrones[Math.floor(Math.random()*liveNatureDrones.length)].id;
    let enemyTarget=['defense','escort'].includes(roomType)&&defenseShip?defenseShip:player;
    if(core?.id==='nature'&&liveNatureDrones.length&&e.natureTargetDroneId!==undefined){
      const chosen=liveNatureDrones.find(d=>d.id===e.natureTargetDroneId);
      if(chosen)enemyTarget=chosen;else{e.natureTargetDroneId=undefined;}
    }
    const targetX=enemyTarget.x,targetY=enemyTarget.y;
    let ex=targetX-e.x,ey=targetY-e.y,el=Math.hypot(ex,ey)||1;
    if(hardModeActive()&&!e.isMiniBoss&&!e.isFinalBoss&&e.role!=='warden'){
      if((e.hardShieldActive||0)>0){
        e.hardShieldActive=Math.max(0,e.hardShieldActive-dt);
        if(e.hardShieldActive===0){e.shieldHp=0;e.shieldMax=0;e.hardShieldTimer=e.hardShieldCycle||rand(11,15);}
      }else{
        e.hardShieldTimer=(e.hardShieldTimer??rand(5,9))-dt;
        if(e.hardShieldTimer<=0){
          e.hardShieldMax=Math.round(e.maxHp*.22);
          e.shieldMax=Math.max(e.shieldMax||0,e.hardShieldMax);
          e.shieldHp=Math.max(e.shieldHp||0,e.hardShieldMax);
          e.hardShieldActive=2.8;
          e.hardShieldCycle=rand(11,15);
          e.shieldPulse=0;
          burst(e.x,e.y,'#ffe38a',9);
          skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.55,max:.55,radius:34,color:'#ffe38a'});
        }
      }
    }
    // A disabled Leech loses its grip even when its movement clock is stopped.
    if(e.attached&&(e.frozen>0||e.stunned>0)){e.attached=false;e.sated=2.2;}
    const moveFactor=enemyMoveFactor(e,dt);
    if(e.frozen<=0&&(e.stunned||0)<=0){
      // Replace the entire hostile turn, including specialist, convoy and
      // contact behavior. Status timers still count down while turned.
      if(e.delusion>0){
        if(e.hp>0)advanceDeludedShip(e,dt,moveFactor,fireStep);
        continue;
      }
      const firstShot=enemyShots.length;
      if(e.isMiniBoss){
        // Hold position while aiming so the marked lines stay reliable.
        if(!e.salvo){
          e.x+=ex/el*e.speed*moveFactor*dt;
          e.y+=ey/el*e.speed*moveFactor*dt;
        }
        const aiming=!!e.salvo,shotsBefore=enemyShots.length;
        if(e.titan)advanceTitan(e,dt,targetX,targetY,volley,enemyShots,survival?e.damage:14+room*.45);
        else{
          if(!survival&&!aiming)e.pattern=e.crossfire?'fork':'fan';
          const wave=volley||{tempo:1,speed:1.1,shots:5};
          advanceBoss(e,dt,wave,Math.atan2(ey,ex),enemyShots,survival?e.damage:14+room*.45);
          if(!survival&&enemyShots.length>shotsBefore)e.crossfire=!e.crossfire;
        }
        if(!aiming&&e.salvo)sfx('boss_aim',(e.x-player.x)/CORE_TARGET_RANGE);
        if(enemyShots.length>shotsBefore)sfx('boss_volley',(e.x-player.x)/CORE_TARGET_RANGE);
      }
      else if(['leech','mimic','stalker','parasite','collector'].includes(e.role)){
        moveSpecialist(e,dt,e.speed*moveFactor,player,dash,xpDrops,patrolReaction);
        if(e.inactive||e.attached||e.husk||e.sated>0)continue;
      }
      else if(e.role==='artillery'){
        if(el>235){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<175){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}
        if(e.telegraph>0){
          e.telegraph-=dt;
          if(e.telegraph<=0){
            sfx('hostile_fire',(e.x-player.x)/CORE_TARGET_RANGE);
            const aa=e.aimAngle??Math.atan2(targetY-e.y,targetX-e.x);
            enemyShots.push({x:e.x,y:e.y,vx:Math.cos(aa)*145*shotSpeed,vy:Math.sin(aa)*145*shotSpeed,r:5,life:4,color:e.color,attack:'artillery',launchLife:4,damage:e.damage*1.15});
            e.cd=2.42;
          }
        }else{
          e.cd-=fireStep;
          if(e.cd<=0){
            e.aimAngle=Math.atan2(targetY-e.y,targetX-e.x);
            e.aimX=targetX;e.aimY=targetY;e.telegraph=.9;e.cd=3.7;
            sfx('aim_warning',(e.x-player.x)/CORE_TARGET_RANGE);
          }
        }
      }
      else if(e.role==='rammer'){
        if(e.chargeWindup>0){e.chargeWindup-=dt;if(e.chargeWindup<=0)e.chargeTime=.48;}else if(e.chargeTime>0){
          e.chargeTime-=dt;
          e.x+=e.chargeVx*dt;
          e.y+=e.chargeVy*dt;
          if(e.chargeTime<=0){e.chargeVx=0;e.chargeVy=0;e.cd=1.8;}
        }else{
          e.x+=ex/el*e.speed*moveFactor*dt;
          e.y+=ey/el*e.speed*moveFactor*dt;
          e.cd-=fireStep;
          if(e.cd<=0){
            e.chargeWindup=.58;
            sfx('rush_warning',(e.x-player.x)/CORE_TARGET_RANGE);
            e.chargeX=targetX;
            e.chargeY=targetY;
            const ca=Math.atan2(e.chargeY-e.y,e.chargeX-e.x);
            const chargeSpeed=e.speed*3.6;
            e.chargeVx=Math.cos(ca)*chargeSpeed;
            e.chargeVy=Math.sin(ca)*chargeSpeed;
            e.cd=2.8;
          }
        }
      }
      else if(e.role==='shooter'){
        if(el>175){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<125){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}
        e.cd-=fireStep;
        if(e.cd<=0){
          e.cd=1.94;
          sfx('hostile_fire',(e.x-player.x)/CORE_TARGET_RANGE);
          enemyShots.push({x:e.x,y:e.y,vx:ex/el*115*shotSpeed,vy:ey/el*115*shotSpeed,r:3,life:3,color:e.color||'#ff9d83',attack:'shooter',launchLife:3,damage:e.damage});
        }
      }
      else if(e.role==='warden'){
        e.x+=ex/el*e.speed*moveFactor*dt;
        e.y+=ey/el*e.speed*moveFactor*dt;
        e.shieldPulse-=dt;
        if(wardenAuraGrid&&e.shieldPulse<=0){
          e.shieldPulse=2.8;
          const cellX=Math.floor(e.x/wardenAuraCellSize),cellY=Math.floor(e.y/wardenAuraCellSize),auraRadiusSq=112*112;
          for(let gx=cellX-2;gx<=cellX+2;gx++){
            for(let gy=cellY-2;gy<=cellY+2;gy++){
              const bucket=wardenAuraGrid.get(gx+','+gy);
              if(!bucket)continue;
              for(const ally of bucket){
                if(ally===e||ally.hp<=0||ally.isMiniBoss||ally.inactive)continue;
                const dx=ally.x-e.x,dy=ally.y-e.y;
                if(Math.abs(dx)>=112||Math.abs(dy)>=112||dx*dx+dy*dy>=auraRadiusSq)continue;
                ally.wardTime=3;
                ally.shieldMax=Math.max(ally.shieldMax||0,ally.maxHp*.18);
                ally.shieldHp=Math.min(ally.shieldMax,Math.max(ally.shieldHp||0,ally.maxHp*.18));
              }
            }
          }
          burst(e.x,e.y,'#b8a0ff',7);
        }
      }
      else{
        const flank=e.role==='hunter'?Math.sin(roomTime*3+(e.x+camera.x+e.y+camera.y)*.02)*24:0;
        e.x+=((ex/el)*e.speed*moveFactor-(ey/el)*flank*.45)*dt;
        e.y+=((ey/el)*e.speed*moveFactor+(ex/el)*flank*.45)*dt;
      }
      // Store IDs, not enemy objects, so volleys still counter correctly after resume.
      for(let i=firstShot;i<enemyShots.length;i++){
        const shot=enemyShots[i];
        shot.sourceId=e.id;
        if(e.sirenPower!=null){
          shot.sirenPower=e.sirenPower;
          shot.damage*=e.sirenPower;
        }
      }
      if(['defense','escort'].includes(roomType)&&defenseShip&&dist(e,defenseShip)<e.r+defenseShip.r){
        defenseShip.hp=Math.max(0,defenseShip.hp-(e.damage||18)*(e.sirenPower??1)*.42*dt*(challengeModifier?.enemyDamage||1));
        if(defenseShip.hp<=0){failDefense();return true;}
      }
      if(dist(e,player)<e.r+player.r+2)enemyContactDamage(e)
    }
  }
  resolveDefeatedEnemies();
  if(['horde','ambush'].includes(roomType)&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();return true}
}

function patrolReaction(e,text,drain=0){
  if(drain)energy=Math.max(0,energy+drain);
  burst(e.x,e.y,e.color,6);
  damageTexts.push({x:e.x,y:e.y-e.r-20,vx:0,vy:-22,life:.84,max:.84,text,color:e.color,crit:false});
}


// Stop immediately if a projectile destroys the convoy.
function updateHostileShots(dt,bh){
  const convoy=(roomType==='defense'||roomType==='escort')?defenseShip:null;
  const horizon=core.id==='nova'&&player.ascension>=20&&skillFx.find(f=>f.type==='horizon'&&f.life>0);
  const guard=player.path==='Guardian'&&player.ascension>=15;
  for(const b of enemyShots){
    if(b.life<=0)continue;
    const step=Math.min(dt,b.life);
    if(horizon){
      const d=dist(horizon,b);
      if(d<22){b.life=0;burst(b.x,b.y,'#fff3a2',2);continue;}
      if(d<horizon.radius){
        const pull=step*1500*(1-d/horizon.radius)/d;
        b.vx+=(horizon.x-b.x)*pull;
        b.vy+=(horizon.y-b.y)*pull;
      }
    }
    if(guard){
      const drone=natureDrones.find(d=>d.hp>0&&!d.guardTime&&pointSegmentDistance(d.x,d.y,b.x,b.y,b.x+b.vx*step,b.y+b.vy*step)<25);
      if(drone){
        drone.guardTime=2;
        b.life=0;
        field('ascensionWave',drone,.25,28);
        continue;
      }
    }
    const hit=shotContact(b,step,player,core?.id==='nature'?natureDrones:null,convoy,bh);
    b.x+=b.vx*step;
    b.y+=b.vy*step;
    b.life-=dt;
    if(!hit)continue;
    b.life=0;
    if(hit!==bh){
      skillFx.push({type:'hostileImpact',x:b.x,y:b.y,life:.19,max:.19,radius:b.titan?26:16,
       attack:b.titan||b.attack,pale:b.pale});
    }
    if(hit===player){
      damagePlayer((b.damage??(12*(1+room*.02+(level-1)*.025)))*(challengeModifier?.enemyDamage||1),true,b.sourceId);
    }else if(hit===convoy){
      convoy.hp=Math.max(0,convoy.hp-5*(b.sirenPower??1));
      if(convoy.hp<=0){failDefense();return true;}
    }else if(hit!==bh){
      hit.hp=Math.max(0,hit.hp-(b.damage??10));
      burst(hit.x,hit.y,'#ff9d83',3);
    }
  }
  enemyShots=enemyShots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
}


let lastPaint=-Infinity,paintedState,paintedPreview;
// Only repaint the small portrait on menu frames. The paused arena stays asleep.
let portraitFrame=-1,portraitTier=0;
function frame(t){
  const dt=Math.max(0,Math.min(.033,(t-last)/1000||0));
  last=t;
  if(state==='playing'&&!roomTransition&&!ultimateCinematic&&!drill)playEncounterInsert();
  const active=shouldSimulate(state,roomTransition,ultimateCinematic);
  if(active){
    if(!player?.routeFork||state==='portal'||state==='station'||state==='portalTransition'){
      combatVisuals.advance(dt,station?.pilot||player,reducedMotion.matches);
      signatures.advance(dt);
    }
    update(dt);
    updateFieldDelivery(dt);
    if(survival&&state==='playing'&&roomTime>=saveAt)saveSurvival();
    if(drill)tickTraining(dt);
  }
  updateRunBanter(dt);
  syncScreenGraphics();
  if(state==='weapon-inventory'||state==='companion-inventory'){
    const tick=reducedMotion.matches?0:Math.floor(t*.03);
    if(portraitFrame!==tick&&!$('modal').classList.contains('browsing')){
      paintEquipmentAura($('equipmentAura'),t*.001,reducedMotion.matches);
      portraitFrame=tick;
    }
  }else if((state==='coreselect'||state==='evolution'||state==='cutscene')&&coreMedia.art){
    const tick=reducedMotion.matches?0:Math.floor(t*.03);
    if(portraitFrame!==tick||canvasDirty){
      if(state==='cutscene'){
        narrative.paintPortrait(t*.001);
      }else{
        const choosing=state==='coreselect';
        const id=choosing?cores[$('modal').dataset.selectedCore]?.id:core?.id;
        const canvas=choosing?$('coreHoloGlyph')?.querySelector('canvas'):$('evolutionPreview');
        if(canvas?.isConnected){
          paintEvolution(canvas,coreMedia,id,choosing?(portraitTier||saveData.coreRanks?.[id]||0):Number(canvas.dataset.tier),t*.001,reducedMotion.matches);
          if(choosing&&saveData.showSignatureOrbit===true)signatures.portrait(canvas,id,saveData.equippedVoidWeapons?.[id],drawIcon,t*.001,reducedMotion.matches);
        }
      }
      portraitFrame=tick;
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


function persist(){
 return developerMode||writeProfile(saveData);
}

function writeProfile(profile){
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));return true;}
 catch{return false;}
}

// Dev inventories already contain every item. Roll once against the real
// collection so NEW, duplicate conversions and pity match what gets saved.
function buyDeveloperDeliveries(count){
 if(!developerMode)return null;
 let profile;
 try{profile=JSON.parse(localStorage.getItem(SAVE_KEY));}
 catch{return null;}
 if(!Number.isFinite(profile?.coreCurrency))return null;
 profile.deliveryCourse=saveData.deliveryCourse;
 const purchase=buyDeliveries(profile,count,true);
 if(!purchase||!writeProfile(purchase.saveData))return null;

 // Mirror the result without exporting dev unlocks or replacing the loadout.
 const saved=purchase.saveData;
 saveData.coreCurrency+=saved.coreCurrency-profile.coreCurrency;
 saveData.voidWeaponPity=saved.voidWeaponPity;
 saveData.voidWeaponNextLegendarySignature=saved.voidWeaponNextLegendarySignature;
 saveData.deliveryCourse=saved.deliveryCourse;
 saveData.coreShards=saved.coreShards;
 return purchase.rewards;
}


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
 if(oldWidth&&oldHeight){
  signatures.resetTrails();
  camera.x*=W/oldWidth;
  camera.y*=H/oldHeight;
 }
 const activeMaze=roomType==='lockdown'&&!player?.routeFork?keyMaze:null;
 reflowArena(oldWidth,oldHeight,W,H,[
  [player,blackHole,roomObjective?.hazard,defenseShip,cargoRoute?.from,cargoRoute?.to,portalTransition,
   player?.roomEntry,movement.touch,movement.fire,movement.cursor],
  escortRoute?.points,objectiveNodes,roomObjective?.hazard?.strikes,survival?.event?.strikes,keyNodes,portals,enemies,environmentHazards,enemyShots,
  bullets,lasers,lightningArcs,skillMissiles,skillFx,signatures.pool,combatVisuals.sparks,ultFx,featherTraps,elementalSummons,natureDrones,
  companionCombatState.projectiles,particles,damageTexts,dashTrails,xpDrops,stars
 ],activeMaze,player);
 if(station){
  layoutStation(station,W,H);
  movement.flight.stop();
  movement.course=null;
  station.hover=null;
 }
 if(portals.length){
  layoutRoutes(portals,W,H,player?.routeFork?.side??1);
  movement.flight.stop();
  movement.course=null;hoveredPortal=selectedPortal=null;
 }
 combatVisuals.lastX=combatVisuals.lastY=null;
 if(activeMaze&&player?.roomEntry){
  player.roomEntry.targetX=activeMaze.start.x;
  player.roomEntry.targetY=activeMaze.start.y;
 }
}

function roamingSector(){
 return currentWorld>=0&&roomType!=='lockdown';
}

function followCore(dt){
 const dx=followAxis(player.x,W,dt),dy=followAxis(player.y,H,dt);
 if(!dx&&!dy)return;
 camera.x+=dx;
 camera.y+=dy;
 panPoint(player,dx,dy);
 if(!blackHole?.inactive)panPoint(blackHole,dx,dy);
 panPoint(defenseShip,dx,dy);
 panPoint(cargoRoute?.from,dx,dy);
 panPoint(cargoRoute?.to,dx,dy);
 if(escortRoute)panGroup(escortRoute.points,dx,dy);
 panGroup(objectiveNodes,dx,dy);
 if(roomObjective?.hazard){
  panPoint(roomObjective.hazard,dx,dy);
  if(roomObjective.hazard.strikes)panGroup(roomObjective.hazard.strikes,dx,dy);
 }
 if(survival?.event?.strikes)panGroup(survival.event.strikes,dx,dy);
 panGroup(enemies,dx,dy);
 panGroup(environmentHazards,dx,dy);
 panGroup(enemyShots,dx,dy);
 panGroup(bullets,dx,dy);
 panGroup(lasers,dx,dy);
 panGroup(lightningArcs,dx,dy);
 panGroup(skillMissiles,dx,dy);
 panGroup(skillFx,dx,dy);
 panGroup(ultFx,dx,dy);
 panGroup(featherTraps,dx,dy);
 panGroup(elementalSummons,dx,dy);
 panGroup(natureDrones,dx,dy);
 panGroup(companionCombatState.projectiles,dx,dy);
 panGroup(particles,dx,dy);
 panGroup(damageTexts,dx,dy);
 panGroup(dashTrails,dx,dy);
 panGroup(xpDrops,dx,dy);
 panGroup(signatures.pool,dx,dy,signatures.count);
 panGroup(combatVisuals.pool,dx,dy,combatVisuals.count);
 panGroup(combatVisuals.sparks,dx,dy,combatVisuals.sparkCount);
 if(combatVisuals.lastX!==null){
  combatVisuals.lastX-=dx;
  combatVisuals.lastY-=dy;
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
 const selected=document.querySelector('#modal:not(.browsing) .gallery-track .active');
 if(selected)revealSelection(selected,true);
 const portrait=document.querySelector('#modal :is(.guide-roster,.registry-choices,.archive-nav) [aria-pressed=true]');
 if(portrait)portrait.scrollIntoView({block:'nearest',inline:'center'});
}
fitGameScreen();
window.addEventListener('resize',fitGameScreen);
reducedMotion.addEventListener('change',()=>{canvasDirty=true;});


const runBanter=createRunBanter();
const renderBanter=createBanterHud($('runBanter'));

function updateRunBanter(dt){
  const call=runBanter.tick(dt,{
    player,build,kills,state,
    ready:energy>=100&&!player?.sovereign&&!blackSunActive(),
    finalBoss:blackHole?.isFinalBoss?blackHole:null,
    enabled:!drill&&saveData.hud.banter,
    blocked:roomTransition||ultimateCinematic||player?.roomEntry||
      !hud.combatStatsPanel.hidden||hud.radar.classList.contains('expanded')
  });
  renderBanter(call,reducedMotion.matches);
}

const dismissTooltips=setupTooltipHandlers();
setupInputHandlers();
setupCombatHudHandlers();
applyHudPreferences();
for(const query of [touchPrompts,finePointer])query.addEventListener('change',()=>{
  if(state==='settings'&&$('manualBack'))showFlightManual(settingsReturn);
});
bindFlightAction(hud.ultimateHud,castUltimate);
bindFlightAction(hud.skillHud,useCoreSkill);
bindFlightAction(hud.dashHud,performDash);
bindFlightAction(hud.pauseBtn,()=>{sfx('ui');pauseGame();});
showMainMenu();
requestAnimationFrame(frame);
window.__voidLoaderReady?.();


})();
