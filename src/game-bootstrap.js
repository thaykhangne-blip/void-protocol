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
import {drawCorvusEffect,drawRavenBrand} from './render/cores/corvusFx.js?v=19';
import {drawCorvusPose} from './render/cores/corvusArt.js?v=11';
import {drawFrostWard} from './render/cores/frostFx.js?v=12';
import {drawIceBurst,drawIceStatus,frostRadius} from './render/effects/castArts.js?v=18';
import {drawDash} from './render/effects/elementFx.js?v=12';
import {drawCrimsonImpact,drawBleed,drawBloodGuard,drawBloodHost} from './render/cores/crimson/crimsonFx.js?v=7';
import {drawFlashArc,drawShockCage} from './render/cores/flash/flashFx.js?v=2';
import {approachPoint, fleetSlots, restoreFleet, followAxis, panPoint, panGroup} from './systems/sector.js';
import {createOrbitalScenery} from './render/world/orbitalScenery.js?v=9';
import {drawMinimap, drawHazard, drawSectorSky, drawHorizonRings, drawGlobe, drawPlanetWeather, drawAtmosphere} from './render/world/sectorArt.js?v=5';
import { createMovement, movementKey, flyToPortal } from './systems/controls.js?v=9';
import {coreStatuses,paintStatusHud,statusPanel,resumeStatusClocks,createBossBuffs,createBossDebuffs,bossBuffEntries} from './ui/coreStatuses.js?v=14';
import {elementLabel} from './ui/elementSymbols.js?v=3';
import {createIconSet} from './ui/icons.js?v=73';
import { createGameAudio } from './audio/audio.js?v=6';
import { buildCrystalSprites, drawLightCrystals, drawFinaleCharge } from './render/cores/auralis/auralisArt.js?v=16';
import {advanceCrystalFlight,trackAuralisTarget} from './abilities/auralisCrystal.js?v=3';
import { preloadCoreMedia, coreCue } from './render/coreMedia.js?v=60';
import { evolutionTier, aetherScale, coreArtForTier, drawCrest, paintEvolution } from './render/evolutionArt.js?v=51';
import { SignatureFx, drawSignatureWake } from './render/effects/signatureFx.js?v=49';
import {drawPrismAllies} from './render/cores/prism/prismFx.js?v=31';
import {paintSprite,spriteLost} from './render/spriteCache.js';
import {paintFieldUnit,buildFleetArt,flashHull,paleHull} from './render/entities/enemyArt.js?v=9';
import {drawSalvoCharge,drawPatrolAttack,drawHostileShot,drawHostileImpact} from './render/entities/hostileArt.js?v=2';
import {drawTitanPlate} from './render/entities/titanArt.js?v=6';
import {titans,campaignTitan,advanceTitan} from './modes/titans.js?v=5';
import {impactAngle,pushOnHit,stepImpact,shotContact,incomingShot} from './systems/impact.js?v=2';
import {dashForms,drawDashEffect} from './systems/dashForms.js?v=13';
import {finishShot,finishBolt,finishVine,finishCast} from './render/effects/evolvedArt.js?v=2';
import {drawEvolutionAccents} from './render/effects/evolutionMarks.js?v=1';
import { projectileCore, CombatVisuals, buildGlows, arenaCursor } from './render/combatVisuals.js?v=62';
import { buildAbilitySprites, abilityExtent, drawAbilities, drawSunFace, emberRadius } from './render/abilitySprites.js?v=60';
import {buildNatureSummons,drawNatureSummons} from './render/cores/natureSummons.js';
import {buildCompanionSprites, drawCompanionAura, drawCompanionEffects, drawDelusionTags, drawSirenFallback} from './render/entities/companionSprites.js?v=10';
import {buildWell, combatStrip, drawFrame, frameNumber} from './render/pixelSprites.js?v=51';
import { arenaSize, canvasSize, mazeCellSize, reflowArena, uiZoom, isCodexState, shouldSimulate, shouldPaint } from './systems/framePolicy.js?v=8';
import { worlds, tutorialWorld, terminus } from './data/worlds.js?v=22';
import { cores, elements } from './data/cores.js?v=19';
import {signals,signalOptions,nextSignal,decideSignal,signalEnding} from './data/signals.js?v=3';
import {specialists,patrolPool,claimHusk,phaseOut,moveSpecialist} from './modes/patrols.js?v=1';
import {enemyArmor,singularityArmor,enemyDefense,ravenBrandStacks,restoreCoreArmor} from './systems/armor.js?v=2';
import { perkDescriptions, PERKCODEXDATA, PERK_MAX_RANK, PERK_RARITY, newPerks, perkByTitle, coreRelics, relicByTitle, normalizeRelicLabel, syncCoreRelics } from './data/perks.js?v=21';
import {perkOwner, supportsPerk, drawPerks, grantPerk, perkStat, tickPerkTimers, secondWindHeal, survivalXP, boostAttackRate, killEnergy, attractXP} from './systems/perkRules.js?v=6';
import { pointSegmentDistance } from './utils/geometry.js';
import { createRicochetSystem } from './systems/ricochet.js?v=1';
import { worldIntroScenes, worldOutroScenes, inRunCommsScenes, allStoryScenes, corporateMemos, campaignInterludes, campaignConvergenceScene, withEvidence, bossArrival, loreRecovery, survivalEncounter } from './data/story.js?v=28';
import { paintStoryShot } from './render/storyCinema.js?v=8';
import { createRunBanter } from './systems/banter.js?v=3';
import { createBanterHud } from './ui/banter.js?v=2';
import { createNarrativeSystem } from './systems/narrative.js?v=11';
import { PRISM_SUMMON_IDS, activePrismSummons, getElementalSummonCount, getUltimateMasteryRank } from './abilities/ultimateScaling.js?v=2';
import { getPrimaryAttackTarget as selectPrimaryAttackTarget } from './abilities/targeting.js?v=5';
import { fireCinderBarrage, guideCinderFireball } from './abilities/autoAttacks/cinder.js?v=2';
import { getProjectileDamageMultiplier } from './abilities/autoAttacks/projectiles.js';
import { executeAutoAttack } from './abilities/autoAttacks/execute.js?v=16';
import {nextAetherBeam,inAetherBeam} from './abilities/autoAttacks/nova.js?v=5';
import {makeEventideShards} from './render/cores/aether/eventideArt.js?v=2';
import {createRendLabels} from './render/cores/aether/rend.js?v=1';
import {drawPortalBeam} from './render/cores/aether/aetherRifts.js?v=3';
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

// @runtime
})();
