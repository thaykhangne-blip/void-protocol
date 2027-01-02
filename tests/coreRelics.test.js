import {enemyDefense,ravenBrandStacks} from '../src/systems/armor.js';
import {getCompanion,createCompanionCombatState} from '../src/systems/companions.js';
import {cores} from '../src/data/cores.js';
import {evolutionStep,ascensions} from '../src/data/ascension.js';
import {runtimeSource,runtimeFile} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {executeAutoAttack} from '../src/abilities/autoAttacks/execute.js';
import {getPrimaryAttackTarget as selectPrimaryAttackTarget} from '../src/abilities/targeting.js';
import {applyVoidWeaponStats,getVoidWeaponBonuses,getVoidWeapon} from '../src/systems/voidWeapons.js';
import {dashForms,drawDashEffect} from '../src/systems/dashForms.js';
import {PERK_MAX_RANK,normalizeRelicLabel,syncCoreRelics} from '../src/data/perks.js';
import {perkOwner} from '../src/systems/perkRules.js';
import {pointSegmentDistance} from '../src/utils/geometry.js';
import {shotContact} from '../src/systems/impact.js';
import {emberRadius} from '../src/render/abilitySprites.js';
import {createRicochetSystem} from '../src/systems/ricochet.js';
import {tickPerkTimers,secondWindHeal} from '../src/systems/perkRules.js';

const source=runtimeSource;
function between(s,from,to){
 const i=s.indexOf(from),j=s.indexOf(to,i+1);
 assert.ok(i>=0&&j>i,from);
 return s.slice(i,j);
}
const combat=source('combat'),loop=source('gameLoop'),progression=source('progression');
// Run the actual damage, projectile, dash and skill paths without canvas or audio.
const engine=[
 source('coreRelics'),
 combat,
 between(progression,'function addEnergy','function showCoreEvolution'),
 between(progression,'function cooldownFactor','function newPlayer'),
 between(loop,'function resolveDefeatedEnemies','function update(dt)'),
 runtimeFile('loop/drones'),
 runtimeFile('loop/playerShots')+'\nfunction projectiles(dt){updatePlayerShots(dt,blackHole||{inactive:true,hp:0});}'
].join('\n');

const enemy=(x=140,y=100)=>({hp:1000,maxHp:1000,x,y,r:8,type:'drone',damage:5});
function arena(id,upgrades={}){
 const noop=()=>{},one=()=>1;
 const a={enemyDefense,ravenBrandStacks,evolutionStep,ascensions,PERK_MAX_RANK,normalizeRelicLabel,perkOwner,dashForms,lasers:[],enemyShots:[],core:{id,range:id==='corvus'?cores.find(c=>c.id===id).range:440},player:{x:100,y:100,r:8,damage:20,hp:100,maxHp:100,armor:0,skillCooldown:0,critChance:0,
  dashCharges:1,inv:0,shots:1,...upgrades},enemies:[enemy()],blackHole:null,build:[],state:'playing',roomType:'horde',
  roomObjective:{kills:0,target:10},roomCombatStats:{},stageXpCap:100,stageXpEarned:0,room:1,level:1,
  W:800,H:600,roomKills:0,kills:0,xpDrops:[],energy:0,shards:0,survival:null,drill:null,element:null,
  ultLevel:0,dashCooldown:0,dashTrails:[],movement:{headingX:1,headingY:0},natureDrones:[],featherTraps:[],
  particles:[],skillMissiles:[],companionDefenseBonus:()=>0,bullets:[],skillFx:[],ultFx:[],lightningArcs:[],damageTexts:[],performance,dist:(p,q)=>Math.hypot(q.x-p.x,q.y-p.y),
  rand:(lo,hi)=>(lo+hi)/2,pointSegmentDistance,createRicochetSystem,emberRadius,tickPerkTimers,secondWindHeal,
  combatVisuals:{cast:noop,hit:noop,contact:noop},signatures:{hit:noop},sfx:noop,playCoreSound:noop,
  getCompanionDamageAmplification:one,activeCompanion:noop,companionDamageTakenMultiplier:one,
  absorbCompanionShields:d=>d,beginCompanionIncomingDamage:noop,trainingAction:one,
  notify:noop,updateUI:noop,impactAngle:noop,pushOnHit:noop,compactEffectsByLife:noop};
 if(id==='corvus')Object.assign(a.player,{crows:0,grudge:0,orbitTime:0,orbitPhase:0,
   corvusSerial:0,swingCount:0,swingHeals:[],sideCannons:0,scytheBonus:0,fireRate:1,...upgrades});
 runInNewContext(engine,a);
 a.burst=noop;
 a.hit=(type,flags={})=>{
  const {x,y}=a.enemies[0];
  a.bullets=[{x,y,r:6,life:1,type,damage:10,vx:0,vy:0,...flags}];
  a.projectiles(.01);
 };
 a.fire=()=>executeAutoAttack({...a,CORE_TARGET_RANGE:440,RICOCHET_LINK_RANGE:160,getPrimaryAttackTarget:()=>a.enemies[0]});
 return a;
}

test('Ember counts only burning impacts and rewards a connecting ring pulse once per group',()=>{
 const a=arena('ember',{kindledEngine:2,crownOfCinders:1,sunfireReservoir:2,scorchingWake:1});
 const [t]=a.enemies,near=enemy(160),far=enemy(390);
 a.enemies.push(near,far);
 a.hit('fire',{forceCrit:true});
 assert.ok(t.burn>0);
 assert.ok(!t.burnStacks);
 a.hit('fire',{forceCrit:true});
 assert.equal(t.burnStacks,2);
 for(let i=0;i<2;i++)a.hit('fire');
 assert.equal(near.hp,1000);
 a.hit('fire');
 assert.equal(near.hp,980);
 assert.equal(far.hp,1000);
 a.useCoreSkill();
 a.updateCoreSkill(.01);
 assert.equal(a.energy,17);
 a.enemies=[far];
 a.updateCoreSkill(.5);
 assert.equal(a.energy,17);
 a.enemies=[near,far];
 a.performDash();
 assert.equal(near.burn,3);
 assert.ok(!far.burn);
});

test('Ignition Cascade has a three-target limit, and Last Spark has a 30s cooldown',()=>{
 const a=arena('ember',{ignitionCascade:1,emberLastSpark:1,hp:36,skillCooldown:10});
 a.enemies=[enemy(180),enemy(120),enemy(100),enemy(200)];
 for(let i=0;i<3;i++)a.onRelicKill({...enemy(100),burn:2});
 assert.deepEqual(a.enemies.map(e=>e.burn||0),[3,3,3,0]);
 a.damagePlayer(2);
 assert.equal(a.player.skillCooldown,0);
 a.player.inv=0;a.player.skillCooldown=10;
 a.damagePlayer(2);
 assert.equal(a.player.skillCooldown,10);
 tickPerkTimers(a.player,30);
 a.player.inv=0;a.damagePlayer(2);
 assert.equal(a.player.skillCooldown,0);
});

test('Frost arrows accumulate Chill, scale on existing stacks and prime a single ward',()=>{
 const a=arena('frost',{crystalResonance:2,stillwaterFocus:2,rimePlating:2,blueHour:2});
 const [t]=a.enemies;
 a.hit('ice');a.hit('ice');a.hit('ice');
 assert.equal(t.hp,1000-10-11-12);
 assert.equal(t.frostStacks,0);
 assert.ok(t.frozen>0);
 assert.equal(a.energy,4);
 a.hit('ice');
 assert.equal(t.hp,952);
 assert.equal(a.relicProtection(100),70);
 assert.equal(a.relicProtection(100),100);
 a.arrowChill({...enemy(),frostStacks:4});
 assert.equal(a.energy,4);
 tickPerkTimers(a.player,1);
 a.arrowChill({...enemy(),frostStacks:4});
 assert.equal(a.energy,8);
});

test('Winter Pulse freezes chilled foes and chained shatters count each kill once in either order',()=>{
 for(const reverse of [false,true]){
  const a=arena('frost',{winterPulse:1,shardstorm:1,frostGlacierHeart:1,frostEmergencyCooldown:8});
  const t=enemy(170),near=enemy(190);
  t.slow=near.slow=1;
  a.enemies=reverse?[near,t]:[t,near];
  a.performDash();
  assert.equal(t.frozen,1);
  assert.equal(near.hp,988);
  t.hp=0;near.hp=10;
  a.resolveDefeatedEnemies();
  assert.equal(a.enemies.length,0);
  assert.equal(a.roomObjective.kills,2);
  assert.equal(a.player.frostEmergencyCooldown,4);
 }
});

test('Glacial Bastion activates with the emergency ward, respecting range',()=>{
 const a=arena('frost',{hp:52});
 a.applyCoreEvolution(10);
 a.player.hp=51;
 a.enemies.push(enemy(240));
 a.damagePlayer(10);
 assert.equal(a.enemies[0].frozen,2);
 assert.ok(!a.enemies[1].frozen);
});

test('Flash gets energy per real chain jump, stuns on bolt four, and restores a dash only on hit',()=>{
 const a=arena('flash',{voltageSpike:2,arcFlash:1,stormChaser:1,liveWire:1});
 const [first]=a.enemies,next=enemy(200);
 a.enemies.push(next);
 a.fire();a.fire();a.fire();
 assert.equal(a.energy,6);
 assert.ok(!first.stunned);
 a.player.critChance=1;
 a.applyCoreEvolution(15);
 a.fire();
 assert.equal(first.stunned,.9);
 assert.equal(next.stunned,.5);
 a.blackHole=enemy(300);
 a.performDash();
 assert.equal(next.stunned,.6);
 assert.equal(a.player.dashCharges,0);
 a.useCoreSkill();
 assert.equal(a.player.dashCharges,1);
 a.player.dashCharges=0;a.player.skillCooldown=0;
 a.enemies=[];a.blackHole=null;
 a.useCoreSkill();
 assert.equal(a.player.dashCharges,0);
});

test('Nature vines shorten one recharge per volley, support pulses protect, and dash heals living drones',()=>{
 const a=arena('nature',{deepRoots:2,pollenArmor:2,natureCanopy:1,shots:2,natureDroneCharges:2});
 a.enemies.push(enemy(190));
 a.useCoreSkill();
 const d=a.natureDrones[0];
 assert.equal(d.type,'support');
 a.fire();
 assert.equal(a.player.natureDroneChargeTimer,11.2);
 d.healTimer=0;
 a.updateAlliedDrones(.01);
 assert.equal(a.relicProtection(100),76);
 assert.equal(a.relicProtection(100),100);
 d.hp=d.maxHp*.5;
 const dead={hp:0,maxHp:10};
 a.natureDrones.push(dead);
 a.performDash();
 assert.equal(d.hp,d.maxHp*.5+d.maxHp*.2);
 assert.equal(dead.hp,0);
});

test('Prism distinguishes a new mark from a refresh, gates four-mark pulses, and blocks once per E',()=>{
 const a=arena('elemental',{spectralFocus:2,elementalAftershock:1,fourfoldResonance:2,chromaticShell:1});
 const [t]=a.enemies;
 const hit=name=>a.applyElementalStrike(t,name,10);
 hit('FIRE');hit('FIRE');
 assert.equal(t.hp,980);
 assert.equal(t.elementalEffects.FIRE,9.6);
 hit('FROST');hit('LIGHTNING');hit('NATURE');
 assert.equal(t.hp,893);
 hit('NATURE');
 assert.equal(t.hp,883);
 tickPerkTimers(a.player,1.5);hit('NATURE');
 assert.equal(t.hp,843);
 a.useCoreSkill();
 a.damagePlayer(20);
 assert.equal(a.player.hp,100);
 a.player.inv=0;a.damagePlayer(20);
 assert.equal(a.player.hp,80);
});

test('Crimson blades stack Bleed, gate shield gain, execute, slash and spread to nearby targets',()=>{
 const a=arena('vengeance',{hp:40,redlineInstinct:1,ironOath:2,bloodMoon:1,vengeanceCrimsonMomentum:1,vengeanceRuthlessPursuit:1});
 const [t]=a.enemies;
 const blade=()=>a.hit('crimson',{vengeanceBlade:true});
 blade();
 assert.equal(t.bleedStacks,2);
 t.hp=200;
 blade();
 assert.equal(t.lastHitWasCrit,true);
 assert.equal(t.bleedStacks,3);
 assert.equal(a.player.vengeanceShieldHp,6);
 blade();
 assert.equal(a.player.vengeanceShieldHp,6);
 const other=enemy(170);
 a.enemies.push(other);
 a.performDash();
 assert.equal(a.player.vengeanceShieldHp,11);
 assert.equal(other.hp,1000);
 a.onRelicKill(t);
 assert.equal(other.bleedStacks,2);
});

test('Auralis Lumox echoes to the nearest other living target or falls back without extra stacks',()=>{
 const a=arena('remielle',{coreResonance:2});
 const [t]=a.enemies,near=enemy(180),far=enemy(500);
 a.enemies.push(near,far);
 a.applyLumineBuildup(t,4);
 assert.equal(near.hp,986);
 assert.ok(!near.lumineStacks);
 assert.equal(t.hp,969);
 near.hp=0;
 a.applyLumineBuildup(t,4);
 closeValue(t.hp,969-31-2.4-14);
 assert.equal(a.player.voidflares,2);
 assert.equal(far.hp,1000);
});

test('Aether twin beams reward five Rend stacks with gated Event Horizon cooldown recovery',()=>{
 const a=arena('nova',{aetherTidalLock:1,skillCooldown:2});
 const [t]=a.enemies;
 const beam=()=>a.applyDamage(t,10,'#fff',false,'AETHER TWIN BEAM');
 for(let i=0;i<4;i++)beam();
 assert.equal(a.player.skillCooldown,2);
 beam();beam();
 assert.equal(a.player.skillCooldown,1.5);
 tickPerkTimers(a.player,1);
 beam();
 assert.equal(a.player.skillCooldown,1);
});

test('Blood Frenzy speeds up only the Bleed ticks below half health',()=>{
 const a=arena('vengeance',{vengeanceBloodFrenzy:1,hp:50});
 const [t]=a.enemies;
 a.applyBladeBleed(t,2);
 a.tickBladeBleed(t,.25);
 assert.equal(t.hp,1000);
 a.player.hp=49;
 a.tickBladeBleed(t,.125);
 near(t.hp,1000-5.2);
 a.tickBladeBleed(t,.25);
 near(t.hp,1000-10.4);
 assert.equal(t.bleedDuration,2.375);
});

test('Campaign and Survival apply DEF once before shields and to companion attacks',()=>{
 const a=arena('ember'),t=a.enemies[0];
 t.armor=15;
 assert.equal(a.applyDamage(t,100,'#fff',false),85);
 a.survival={wave:7};
 t.shieldHp=20;
 assert.equal(a.applyDamage(t,100,'#fff',false),85);
 assert.equal(t.shieldHp,0);
 assert.equal(t.hp,850);
 assert.equal(a.applyDamage(t,100,'#fff',false,'COMPANION ECHO · SONIC PULSE'),85);
 assert.equal(t.hp,765);
 t.armor=100;
 assert.equal(a.applyDamage(t,100,'#fff',false),70);
});

test('Flash shares the original hit and each linked hull mitigates its own portion once',()=>{
 const a=arena('flash',{flashLinkTimer:2});
 const first=Object.assign(a.enemies[0],{armor:10,flashLinkGroup:['second']});
 const second=Object.assign(enemy(),{id:'second',flashLinkedUntil:1,armor:20});
 a.enemies.push(second);
 a.addLightningArc=()=>{};
 a.applyDamage(first,100,'#fff',false);
 near(first.hp,910);
 near(second.hp,1000-42*.8);
});

test('burn ticks and their floating damage use the same Survival mitigation as direct hits',()=>{
 const a=arena('ember');
 let shown;
 a.floatDamage=(_x,_y,value)=>shown=value;
 a.survival={wave:7};
 a.e=Object.assign(a.enemies[0],{burn:1,burnStacks:2,burnDps:20,armor:15});
 a.tickEnemyBurn(a.e,.25);
 assert.equal(a.e.hp,991.5);
 assert.equal(shown,8.5);
});

function near(actual,expected){
 assert.ok(Math.abs(actual-expected)<1e-7,`${actual} should equal ${expected}`);
}

test('Snowstorm pulses eight times, keeps the boss opening hit and ends with a global blast',()=>{
 const a=arena('frost');
 const [t]=a.enemies,boss=Object.assign(enemy(600),{isMiniBoss:true});
 a.enemies.push(boss);
 a.blackHole=enemy(700);
 a.energy=100;
 a.resolveUltimateCast();
 const pulse=20*.34*1.65,blast=20*2.2*1.65;
 near(t.hp,1000);
 near(boss.hp,1000-pulse);
 near(a.blackHole.hp,1000-pulse);
 a.updateCoreSkill(.7);
 near(t.hp,1000);
 a.updateCoreSkill(.31);
 near(t.hp,1000-pulse);
 for(let i=0;i<700;i++)a.updateCoreSkill(.01);
 near(t.hp,1000-8*pulse-blast);
 near(boss.hp,1000-9*pulse-blast);
 near(a.blackHole.hp,1000-9*pulse-blast);
 assert.ok(t.frozen>0);
 a.updateCoreSkill(.5);
 near(t.hp,1000-8*pulse-blast);
});

test('Stillpoint adds its own Permafrost and raises guaranteed crit splinters from 45% to 50% of arrow damage',()=>{
 for(const equipped of [false,true]){
  const a=arena('frost',{voidWeaponPassive:equipped?'stillpoint':null});
  const secondary=enemy(170);
  a.enemies.push(secondary,Object.assign(enemy(500),{frozen:2}));
  a.hit('ice',{frostEmpowered:true,forceCrit:true,damage:43});
  const crit=1.8+(equipped?.24:.12);
  near(a.enemies[0].hp,1000-43*crit);
  near(secondary.hp,1000-43*(equipped?.50:.45)*crit);
  assert.equal(secondary.lastHitWasCrit,true);
 }
});

test('equipping Prism Paradox adds the displayed crit stat exactly once at every rank',()=>{
 for(let rank=1;rank<=5;rank++){
  const a=arena('elemental');
  const id='prism-paradox';
  const bonuses=getVoidWeaponBonuses({voidWeaponInventory:{[id]:1},equippedVoidWeapons:{elemental:id},voidWeaponRefinements:{[id]:rank}},'elemental');
  applyVoidWeaponStats(a.player,bonuses);
  const crit=1.8+[.225,.25,.30,.35,.40][rank-1];
  near(a.player.critDamage,crit);
  near(a.applyDamage(a.enemies[0],100,'#fff',true,'PRISM',true),100*(crit+(rank>=3?.05:0)));
  applyVoidWeaponStats(a.player,bonuses,{restoring:true});
  near(a.applyDamage(a.enemies[0],100,'#fff',true,'PRISM',true),100*(crit+(rank>=3?.05:0)));
 }
});

test('Blood Dividend reaches the displayed cap only at full HP and retains the low HP bonus',()=>{
 for(let rank=1;rank<=5;rank++){
  const a=arena('vengeance',{voidWeaponPassive:'blood-dividend',voidWeaponRank:rank});
  const cap=[50,60,70,80,90][rank-1];
  assert.ok(getVoidWeapon('blood-dividend',rank).passive.description.includes('reaching '+cap+'% at full HP'));
  for(const [hp,extra] of [[49,15+5*rank],[50,0],[51,cap/50],[75,cap/2],[100,cap]]){
   a.player.hp=hp;
   near(a.applyDamage(enemy(),100,'#fff',false),100+extra);
  }
 }
});

test('Red Harvest uses landed blade and cleave damage, excluding overkill and Bleed',()=>{
 const a=arena('vengeance',{vengeanceRedHarvest:2,vengeanceSanguineReservoir:true});
 const [t]=a.enemies,other=enemy(176);
 a.enemies.push(other);
 a.hit('crimson',{vengeanceBlade:true});
 near(t.hp,1000-10*1.36);
 near(other.hp,1000-10*.55*1.36);
 assert.equal(other.bleedStacks,1);
 const firstShield=10*1.55*1.36*.04*1.2;
 near(a.player.vengeanceShieldHp,firstShield);
 a.tickBladeBleed(t,.5);
 near(a.player.vengeanceShieldHp,firstShield);
 t.hp=2;t.shieldHp=3;
 a.applyDamage(t,200,'#fff',false,'CRIMSON REAVER');
 near(a.player.vengeanceShieldHp,firstShield+5*.04*1.2);
});

test('Last Rites boosts Defiance and initial Q shield, Reservoir boosts Q pulses but not E',()=>{
 for(let rank=0;rank<=3;rank++){
  const a=arena('vengeance',{hp:50,vengeanceLastRites:rank});
  a.damagePlayer(20);
  near(a.player.hp,50-20*(1-.5*(.75+.05*rank)));
  a.player.hp=100;
  a.energy=100;
  a.resolveUltimateCast();
  near(a.player.vengeanceShieldHp,65*(1+.2*rank));
 }
 const a=arena('vengeance',{vengeanceLastRites:1,vengeanceSanguineReservoir:true});
 a.useCoreSkill();
 near(a.player.vengeanceShieldHp,39);
 a.player.hp=100;
 a.energy=100;
 a.resolveUltimateCast();
 near(a.player.vengeanceShieldHp,39+65*1.2*1.2);
 a.tickCrimsonShields(1);
 near(a.player.vengeanceShieldHp,39+65*1.2*1.2+4.8);
 a.tickCrimsonShields(3);
 near(a.player.vengeanceShieldHp,150);
 a.tickCrimsonShields(10);
 near(a.player.vengeanceShieldHp,0);
});

test('Prism Flight speeds up main and side feathers only while active and uses both strike perks',()=>{
 const a=arena('remielle',{shotSpeed:400,sideCannons:1,phaseFlowPower:2,remielleSkillRelic:1});
 a.useCoreSkill();
 a.fire();
 assert.equal(a.bullets.length,3);
 for(const b of a.bullets)near(Math.hypot(b.vx,b.vy),500);
 a.firePhaseFlowAttack();
 near(a.enemies[0].hp,1000-20*.20*1.36*1.22);
 a.player.skillActive=0;
 a.bullets=[];
 a.fire();
 for(const b of a.bullets)near(Math.hypot(b.vx,b.vy),400);
 assert.equal(a.player.shotSpeed,400);
});

test('Luminous Afterimage counts up to five existing crystals for Void Burst only, including on the Singularity',()=>{
 for(const count of [0,1,4,5,7]){
  const a=arena('remielle',{voidWeaponPassive:'last-light-first-dawn',voidWeaponRank:3});
  const [t]=a.enemies;
  a.featherTraps=Array.from({length:count},()=>({life:5}));
  a.featherTraps.push({life:0},{hit:true,life:8});
  a.blackHole=enemy(200);
  a.energy=100;
  a.player.voidflares=2;
  a.resolveUltimateCast();
  const base=1+Math.min(4,count)*.12,initial=20*.92*1.65*base;
  const dps=20*.22*2*1.65*base*(1+Math.min(5,count)*.12);
  near(t.hp,1000-initial);
  near(a.blackHole.hp,1000-1.05*initial);
  assert.equal(a.player.voidflares,0);
  for(const target of [t,a.blackHole]){
   const before=target.hp;
   a.tickVoidBurst(target,.49);
   near(target.hp,before);
   a.tickVoidBurst(target,.01);
   near(target.hp,before-.5*dps);
   for(let i=0;i<202;i++)a.tickVoidBurst(target,.04);
   near(target.hp,before-8*dps);
   assert.equal(target.voidflareDotTimer,0);
  }
  const before=t.hp;
  a.applyLumineBuildup(t,4);
  near(t.hp,before-20*1.55);
 }
});

test('Gravitational Resonance applies its own 20% slow for 1.2s and respects stronger control',()=>{
 const a=arena('nova',{aetherSlowFieldRank:1});
 a.useCoreSkill();
 const [t]=a.enemies;
 a.updateCoreSkill(.2);
 assert.equal(t.aetherFieldSlowTimer,1.2);
 assert.ok(!t.slow);
 t.stunned=0;
 near(a.enemyMoveFactor(t,.1),.8);
 t.slow=.5;
 near(a.enemyMoveFactor(t,.1),.55);
 t.slow=0;t.frozen=1;
 near(a.enemyMoveFactor(t,.1),0);
 t.frozen=0;
 near(a.enemyMoveFactor(t,.89),.8);
 near(a.enemyMoveFactor(t,.02),1);
});

test('Crystal Ascendancy arrows also crit and shatter on the Singularity',()=>{
 const a=arena('frost',{voidWeaponPassive:'stillpoint'});
 a.blackHole=enemy(190);
 a.bullets=[{x:190,y:100,r:6,life:1,type:'ice',damage:43,vx:0,vy:0,
  forceCrit:true,frostEmpowered:true}];
 a.projectiles(.01);
 near(a.blackHole.hp,1000-43*1.8);
 near(a.enemies[0].hp,1000-43*.50*1.8);
 assert.equal(a.blackHole.lastHitWasCrit,true);
});

test('Swift Current increases strike rate without accelerating the first shot',()=>{
 const a=arena('remielle',{phaseFlowCadence:2});
 a.useCoreSkill();
 a.updateCoreSkill(.119);
 assert.equal(a.enemies[0].hp,1000);
 a.updateCoreSkill(.002);
 near(a.player.phaseFlowTick,.42/1.24-.001);
 near(a.enemies[0].hp,1000-20*.20);
});

test('dash intercepts only live shots along its path, granting energy once per dash',()=>{
 const a=arena('ember');
 a.enemyShots=[{x:117,y:100,r:4,life:2},{x:172,y:111,r:3,life:2},{x:125,y:116,r:4,life:2}];
 a.performDash();
 assert.deepEqual(a.enemyShots.map(s=>s.life),[0,0,2]);
 assert.equal(a.energy,4);
 assert.equal(a.skillFx.filter(f=>f.id==='guard').length,2);
 a.player.dashCharges=1;a.performDash();
 assert.equal(a.energy,4);
});

test('dash thresholds exclude duplicates, foreign perks and evolution labels',()=>{
 const a=arena('remielle');
 a.build.push('Market: Light Resonance','AURALIS: CORE RESONANCE 2','LV 5 · PRISMATIC SNARE','PRISM: CROSSFADE','Phase Drive');
 assert.equal(a.equippedExclusives().size,1);
 a.build.push('Prism Flight: Prism Echo 2','Auralis: First Light');
 assert.equal(a.equippedExclusives().size,3);
 a.build.pop();
 assert.equal(a.equippedExclusives().size,2);
});

for(const id of Object.keys(dashForms))test(id+' dash has a distinct effect and a stronger three-exclusive form',()=>{
 for(const count of [0,1,3]){
  const a=arena(id);
  const t=enemy(224);
  Object.assign(t,{burn:1,slow:1,bleedDuration:2});
  a.enemies=[t,enemy(230),enemy(240),enemy(248)];
  a.natureDrones=[{hp:50,maxHp:100}];
  a.build.push(...Object.keys(PERK_MAX_RANK).filter(title=>perkOwner(title)===id).slice(0,count));
  a.performDash();
  const fx=a.skillFx.filter(f=>f.type==='dashEffect');
  if(id==='corvus'){
   assert.equal(fx.length,0);
   assert.equal(a.dashTrails.length,1);
   assert.equal(a.dashTrails[0].active,false);
   assert.equal(a.skillFx.filter(f=>f.type==='featherstep').length,count?1:0);
   continue;
  }
  if(!count){
   assert.equal(fx.length,0);
   assert.equal(t.hp,1000);
   continue;
  }
  const boost=count===3;
  assert.equal(fx[0].id,id);
  assert.equal(fx[0].boost,boost);
  switch(id){
   case 'ember':assert.equal(t.burn,3);assert.equal(t.hp<1000,boost);break;
   case 'frost':assert.equal(t.frostStacks,boost?0:2);assert.equal(t.frozen>0,boost);break;
   case 'flash':assert.equal(a.lightningArcs.length,boost?4:2);assert.equal(t.stunned>0,boost);break;
   case 'nature':assert.equal(t.vineBound,2);assert.equal(a.natureDrones[0].hp,boost?70:50);break;
   case 'elemental':assert.equal(Object.keys(t.elementalEffects).length,boost?2:1);break;
   case 'vengeance':assert.equal(t.bleedStacks,1);assert.equal(a.player.vengeanceShieldHp||0,boost?4:0);break;
   case 'remielle':assert.equal(t.lumineStacks,boost?2:1);assert.equal(a.enemies[2].lumineStacks||0,boost?2:0);break;
   case 'nova':assert.ok(t.x<224);assert.equal(t.aetherRendStacks,boost?2:1);assert.equal(t.damage,boost?4.5:4.75);break;
  }
  let paints=0;
  const g={save(){},restore(){},rotate(){},translate(){},fillRect(...args){assert.ok(args.every(Number.isFinite));paints++;}};
  for(const reduced of [false,true])for(const effect of fx)drawDashEffect(g,effect,reduced);
  assert.ok(paints>0);
 }
});

test('exclusive kill effects leap from a dying foe to nearby survivors',()=>{
 for(const [id,field] of [['ember','emberBackdraft'],['frost','frostColdSnap'],['vengeance','crimsonRedTide']]){
  const a=arena(id,{[field]:1,skillCooldown:2});
  const t=a.enemies[0],other=enemy(160);
  Object.assign(t,{hp:0,burn:1,frozen:1,bleedDuration:1});
  other.slow=1;
  a.enemies.push(other);
  a.killEnemy(t);
  assert.ok(a.skillFx.some(f=>f.id===id));
  if(id==='ember'){assert.equal(other.burn,3);assert.equal(a.player.skillCooldown,1.4);}
  if(id==='frost')assert.equal(other.frozen,.8);
  if(id==='vengeance'){assert.equal(other.bleedStacks,1);assert.equal(a.player.vengeanceShieldHp,3);}
 }
});

test('attack exclusives trigger real secondary effects and cannot recursively bounce',()=>{
 for(const [id,field] of [['flash','flashStaticRecall'],['nature','natureThornWeave'],['elemental','prismCrossfade'],['remielle','auralisFirstLight'],['nova','aetherTidalLock']]){
  const a=arena(id,{[field]:1,skillCooldown:2});
  const t=a.enemies[0],other=enemy(160);
  a.enemies.push(other);
  if(id==='flash'){
   for(let i=0;i<2;i++)a.applyDamage(t,10,'#fff',true,'LIGHTNING',true);
   assert.equal(other.hp,989);
   tickPerkTimers(a.player,.81);
   a.applyDamage(t,10,'#fff',true,'LIGHTNING',true);
   assert.equal(other.hp,978);
  }
  if(id==='nature'){
   t.vineBound=other.vineBound=2;
   a.applyDamage(t,10,'#fff',false,'VINE');
   assert.equal(other.hp,988.2);
  }
  if(id==='elemental'){
   a.applyElementalStrike(t,'FIRE',10);
   assert.equal(other.hp,1000);
   a.applyElementalStrike(t,'FROST',10);
   assert.ok(other.elementalEffects.FROST>0);
   assert.equal(other.hp,989);
  }
  if(id==='remielle'){
   a.applyLumineBuildup(t);
   assert.equal(t.lumineStacks,2);assert.equal(other.lumineStacks,1);
  }
  if(id==='nova'){
   for(let i=0;i<6;i++)a.applyDamage(t,10,'#fff',false,'AETHER TWIN BEAM');
   assert.equal(other.aetherRendStacks,1);
  }
  assert.ok(a.skillFx.some(f=>f.id===id));
 }
});

test('damage labels aggregate ticks per target and separate shield loss from hull damage',()=>{
 const a=arena('ember'),t=a.enemies[0];
 t.shieldHp=15;
 a.applyDamage(t,10,'#fff',false,'BURN');
 assert.equal(a.damageTexts.length,1);
 a.applyDamage(t,10,'#fff',false,'BURN');
 assert.deepEqual(a.damageTexts.map(d=>d.text),['15','5']);
 a.applyDamage(t,10,'#fff',false,'BURN');
 assert.deepEqual(a.damageTexts.map(d=>d.text),['15','15']);
 a.applyDamage(t,10,'#fff',true,'BURN',true);
 assert.equal(a.damageTexts.length,3);
});

test('a hull warning requires a surviving downward crossing and a shield break fires once',()=>{
 const a=arena('ember',{hp:32});
 const cues=[];
 a.sfx=name=>cues.push(name);
 a.damagePlayer(8);
 a.player.inv=0;
 a.damagePlayer(1);
 assert.deepEqual(cues,['damage','hull_low','damage']);
 cues.length=0;
 const target=a.enemies[0];
 target.shieldHp=9;
 for(let i=0;i<3;i++)a.applyDamage(target,5,'#fff',false);
 assert.deepEqual(cues,['aegis_down']);
});

test('only the primary signature impact adds an accent, including on a shielded target',()=>{
 for(const [id,weapon,tag,expected] of [
  ['ember','cinder-oath','INFERNAL BARRAGE','cinder_burst'],
  ['frost','stillpoint','GLACIAL SHATTER','ice_shatter'],
  ['nature','verdant-covenant','PREDATORY BLOOM','bloom'],
  ['vengeance','blood-dividend','CRIMSON REAVER','blood_pulse']
 ]){
  const a=arena(id);
  const cues=[];
  a.sfx=name=>cues.push(name);
  const target=a.enemies[0];
  target.shieldHp=100;
  a.applyDamage(target,5,'#fff',false,tag);
  a.player.voidWeaponPassive=weapon;
  a.applyDamage(target,5,'#fff',false,tag);
  a.applyDamage(target,5,'#fff',false,tag+' SPLASH');
  assert.deepEqual(cues,[expected]);
 }
});

test('every core has four distinct milestones, two paths and a once-only Q refill',()=>{
 for(const id of Object.keys(ascensions)){
  const a=arena(id);
  assert.equal(new Set(ascensions[id].paths.map(p=>p[0])).size,2);
  for(const lv of [5,10,15,20]){
   if(lv===15)a.player.path=ascensions[id].paths[1][0];
   assert.equal(a.applyCoreEvolution(lv).level,lv);
   assert.equal(a.player.ascension,lv);
   assert.equal(a.player.evoTier,lv/5);
  }
  assert.equal(a.energy,100);
  a.energy=0;
  assert.equal(a.applyCoreEvolution(20),null);
  assert.equal(a.energy,0);
  if(id==='nova'){
   assert.ok(!a.player.aetherAftershockRank);
   assert.ok(!a.player.aetherSlowFieldRank);
  }
 }
});

test('Heat consumes stacks, leaves bounded ground and never feeds itself',()=>{
 const a=arena('ember',{ascension:20,path:'Wildfire'});
 const [t]=a.enemies;
 for(let i=0;i<4;i++)a.hit('fire');
 assert.equal(t.heat,4);
 const hp=t.hp;
 a.hit('fire');
 assert.ok(t.hp<hp-10);
 assert.equal(t.heat,0);
 for(let i=0;i<5;i++)a.heatHit(t,5);
 assert.equal(a.skillFx.filter(f=>f.type==='emberGround').length,1);
 a.heatHit(t,2,true);
 assert.equal(t.heat,0);
});

test('Executioner shatters an unfrozen boss and Stillpoint launches a spear',()=>{
 const a=arena('frost',{ascension:15,path:'Executioner',voidWeaponPassive:'stillpoint'});
 a.enemies[0].isMiniBoss=true;
 for(let i=0;i<3;i++)a.hit('ice');
 assert.equal(a.enemies[0].fracture,0);
 assert.ok(a.skillFx.some(f=>f.type==='iceSpear'));
 assert.equal(a.bullets.filter(b=>b.iceShard).length,4);
});

test('Frost can end Snowstorm without a second energy cost',()=>{
 const a=arena('frost',{ascension:20,frostStormTimer:6,skillShield:0});
 a.castUltimate();
 a.updateCoreSkill(.016);
 assert.equal(a.player.frostStormTimer,0);
 assert.ok(a.enemies[0].frozen>0);
 assert.ok(a.enemies[0].hp<940);
});

test('Flash charges by moving, enhances one whole bolt and adds two jumps beyond the perk cap',()=>{
 for(const rank of [0,2]){
  const a=arena('flash',{ascension:5,flashChainBonus:rank,flashChainPower:1.2});
  a.enemies=Array.from({length:9},(_,i)=>enemy(140+i*25));
  Object.assign(a,{roamingSector:()=>false,dash:0});
  a.movement.flight={move:()=>200};
  runInNewContext(runtimeFile('loop/movement'),a);
  a.updatePilotMovement(1);
  assert.equal(a.player.charge,50);
  a.updatePilotMovement(1);
  assert.equal(a.player.charge,100);
  a.fire();
  assert.equal(a.player.charge,0);
  near(a.enemies[0].hp,1000-20*1.4);
  for(let i=1;i<a.enemies.length;i++)near(a.enemies[i].hp,1000-(i<=5+rank?20*.72*1.2*1.4:0));
  assert.equal(a.lightningArcs.length,6+rank);
  assert.ok(a.lightningArcs.every(arc=>arc.kind==='charged'));
  const chargedLifetime=a.lightningArcs[0].maxLife;
  assert.ok(a.lightningArcs.every(arc=>arc.maxLife===chargedLifetime));
  a.lightningArcs.length=0;
  a.fire();
  assert.equal(a.lightningArcs.length,4+rank);
  assert.ok(a.lightningArcs.every(arc=>!arc.kind&&arc.maxLife===chargedLifetime));
  near(a.enemies[0].hp,1000-20*2.4);
  near(a.enemies[1].hp,1000-20*.72*1.2*2.4);
 }
});

test('Charged Flash has seven upgraded jumps plus a free relay at its own damage',()=>{
 const a=arena('flash',{ascension:5,charge:100,flashChainBonus:2});
 a.enemies=Array.from({length:9},(_,i)=>enemy(140+i*25));
 a.performDash();
 const node=a.skillFx.find(f=>f.type==='conductor');
 a.fire();
 assert.equal(node.charges,1);
 assert.equal(a.lightningArcs.filter(arc=>arc.kind==='charged').length,8);
 near(a.enemies[8].hp,1000-20*.95);
});

test('Flash uses blue impacts for the enhanced bolt and Thunderfield, then returns to gold',()=>{
 const a=arena('flash',{ascension:5,charge:100});
 const impacts=[];
 a.combatVisuals.hit=id=>impacts.push(id);
 a.enemies.push(enemy(200),enemy(260));
 a.fire();
 assert.deepEqual(impacts,['flashBlue','flashBlue','flashBlue']);
 impacts.length=a.lightningArcs.length=0;
 a.pick=list=>list[0];
 a.player.flashFieldTimer=10;
 a.updateCoreSkill(.01);
 assert.deepEqual(a.lightningArcs.map(arc=>arc.kind),['thunder','thunderChain','thunderChain']);
 assert.deepEqual(impacts,['flashBlue','flashBlue','flashBlue']);
 impacts.length=0;
 a.fire();
 assert.deepEqual(impacts,['flash','flash','flash']);
});

test('One Flash charge covers every Side Cannon bolt, its two jumps and Ricochet Circuit',()=>{
 for(const sideCannons of [1,2]){
  const a=arena('flash',{ascension:15,path:'Stormrunner',charge:100,sideCannons,ricochet:2,fireRate:1});
  Object.assign(a,{selectPrimaryAttackTarget,executeAutoAttack,saveData:{attackMode:'auto'},shootCd:0,
    dashCooldown:3,pick:items=>items[0]});
  a.enemies=Array.from({length:10},(_,i)=>enemy(140+i*25));
  const count=sideCannons*2,impacts=[];
  a.combatVisuals.hit=(id,t,crit,tag)=>impacts.push({id,t,tag});
  a.shoot();
  const sides=impacts.filter(h=>h.tag.startsWith('SIDE ARC'));
  assert.equal(sides.length,count*3);
  for(let i=0;i<count;i++){
   const group=sides.slice(3*i,3*i+3);
   assert.deepEqual(group.map(h=>h.tag),['SIDE ARC','SIDE ARC · CHAIN','SIDE ARC · CHAIN']);
   assert.equal(new Set(group.map(h=>h.t)).size,3);
  }
  assert.equal(a.player.charge,0);
  assert.equal(a.dashCooldown,2);
  assert.equal(a.lightningArcs.length,6+2+count*3);
  assert.ok(a.lightningArcs.every(arc=>arc.kind==='charged'));
  assert.ok(impacts.every(h=>h.id==='flashBlue'));
  const bounces=.72*(.65+.65**2);
  near(a.player.runDamage.Basic,20*1.4*(1+5*.72+bounces+count*.35*(1+2*.72)));
  assert.equal(a.player.runDamage.Abilities,undefined);
  a.lightningArcs.length=impacts.length=0;
  a.player.runDamage={};
  a.shoot();
  assert.equal(a.dashCooldown,2);
  assert.equal(a.lightningArcs.length,4+2+count);
  assert.ok(a.lightningArcs.every(arc=>!arc.kind));
  assert.ok(impacts.every(h=>h.id==='flash'));
  near(a.player.runDamage.Basic,20*(1+3*.72+bounces+count*.35));
 }
});

test('Side bolts do not spend extra conductor charges',()=>{
 const a=arena('flash',{ascension:5,charge:100,sideCannons:2});
 a.enemies=Array.from({length:9},(_,i)=>enemy(140+i*25));
 a.performDash();
 const node=a.skillFx.find(f=>f.type==='conductor');
 a.fire();
 assert.equal(node.charges,1);
 assert.equal(a.lightningArcs.filter(arc=>arc.kind==='charged').length,6+4*3);
 near(a.player.runDamage.Abilities,20*.95);
});

test('Charged Flash refunds dash and Thunderclap returns twice on a lone boss',()=>{
 const a=arena('flash',{ascension:20,path:'Stormrunner',charge:100,voidWeaponPassive:'thunderclap-protocol'});
 a.performDash();
 const cd=a.dashCooldown;
 a.enemies[0].isBoss=true;
 const node=a.skillFx.find(f=>f.type==='conductor');
 assert.equal(node.charges,2);
 a.fire();
 assert.equal(a.player.charge,0);
 assert.equal(a.dashCooldown,cd-1);
 assert.ok(a.player.runDamage.Weapon>0);
 const firstReturn=a.player.runDamage.Weapon;
 assert.equal(node.charges,1);
 assert.ok(!node.used);
 a.fire();
 assert.ok(node.used);
 assert.equal(node.charges,0);
 assert.equal(a.dashCooldown,cd-1);
 assert.ok(a.player.runDamage.Weapon>firstReturn);
 const bothReturns=a.player.runDamage.Weapon;
 a.fire();
 assert.equal(a.player.runDamage.Weapon,bothReturns);
});

test('Nature deploys four allies and seed turrets are limited to two',()=>{
 const a=arena('nature',{ascension:5});
 a.applyCoreEvolution(10);
 assert.deepEqual(Array.from(a.natureDrones,d=>d.type),['support','dps','dps','dps']);
 for(let i=0;i<8;i++)a.weaponMissileHit({voidWeaponSeed:true,voidWeaponSeedSplash:true},a.enemies[0]);
 assert.equal(a.skillFx.filter(f=>f.type==='thornTurret'&&f.life>0).length,2);
});

test('Prism pairs trigger distinct reactions and respect cooldowns',()=>{
 for(const [first,second] of [['FIRE','FROST'],['FROST','LIGHTNING'],['FIRE','NATURE'],['NATURE','LIGHTNING']]){
  const a=arena('elemental',{ascension:15,path:'Harmony'});
  const [t]=a.enemies;
  a.enemies.push(enemy(150));
  a.addElementalEffect(t,first);
  a.addElementalEffect(t,second);
  a.prismReaction(t,second);
  if(first==='FROST')assert.equal(t.exposed,3);
  if(second==='NATURE')assert.ok(t.burn>0);
  if(first==='NATURE')assert.ok(t.rooted>0);
  assert.ok(a.enemies[1].elementalEffects[second]>0);
  const hp=t.hp;
  a.prismReaction(t,second);
  assert.equal(t.hp,hp);
  assert.equal(t.reactionCd,.6);
  for(const mark of ['FIRE','FROST','NATURE','LIGHTNING'])a.addElementalEffect(t,mark);
  a.prismReaction(t,second);
  assert.ok(t.cataclysmCd>0&&t.hp<hp);
 }
});

test('Crimson banks sacrifice and bleed, preserves Blood Dividend and spends Debt once',()=>{
 const a=arena('vengeance',{ascension:20,path:'Bloodguard',voidWeaponPassive:'blood-dividend',voidWeaponRank:1});
 a.useCoreSkill();
 assert.equal(a.player.debt,30);
 near(a.applyDamage(a.enemies[0],10,'#fff',false,'BLEED'),15);
 assert.equal(a.player.debt,32);
 a.energy=100;
 a.resolveUltimateCast();
 assert.equal(a.player.debt,0);
 assert.equal(a.skillFx.find(f=>f.type==='bloodHost').count,2);
});

test('Auralis converges only the five zones from a full four-Burst cast before they home',()=>{
 for(const n of [3,4]){
  const a=arena('remielle',{ascension:20,voidflares:n,maxVoidflares:4});
  a.featherTraps.push({fromUltimate:true,life:3});
  a.energy=100;
  a.resolveUltimateCast();
  const finale=a.skillFx.find(f=>f.type==='dawnFinale');
  if(n===3){assert.ok(!finale);continue;}
  assert.ok(finale.life<3+.38);
  const hp=a.enemies[0].hp;
  a.updateSkillFields(3.29);
  assert.ok(a.enemies[0].hp<hp);
  assert.equal(a.featherTraps.filter(f=>f.hit).length,5);
  assert.ok(!a.featherTraps[0].hit);
 }
});

test('Aether recasts launch once, mass is spent, early collapse leaves a horizon',()=>{
 const a=arena('nova',{ascension:20,path:'Devourer',mass:3});
 a.roamingSector=()=>false;
 a.useCoreSkill();
 const cd=a.player.skillCooldown;
 a.useCoreSkill();
 a.updateSkillFields(.02);
 assert.equal(a.player.skillCooldown,cd);
 assert.equal(a.skillFx.find(f=>f.type==='aetherStasis').phase,'moving');
 a.energy=100;
 a.resolveUltimateCast();
 const sun=a.skillFx.find(f=>f.type==='aetherBlackSun');
 near(sun.massPower,1.18);
 assert.equal(a.player.mass,0);
 a.castUltimate();
 a.updateSkillFields(.02);
 assert.ok(!a.blackSunActive());
 assert.equal(a.skillFx.filter(f=>f.type==='horizon').length,1);
});

test('damage reports exclude overkill and percentage weapons scale actual hits',()=>{
 const a=arena('flash',{voidWeaponDamageBonus:.24});
 a.enemies[0].hp=100;
 near(a.applyDamage(a.enemies[0],100,'#fff',false,'LIGHTNING'),124);
 assert.equal(a.player.runDamage.Basic,100);
});

test('Forge explosions stay out of the counter and Keystone converts only excess healing',()=>{
 const a=arena('flash',{voidWeaponPassive:'general-singularity-forge'});
 const [t]=a.enemies;
 for(let i=0;i<4;i++)a.applyDamage(t,1,'#fff',false,'LIGHTNING');
 a.updateSkillFields(.7);
 assert.equal(t.forgeHits,0);
 assert.ok(a.player.runDamage.Weapon>0);
 a.player.voidWeaponPassive='general-eternal-keystone';
 a.player.hp=90;
 a.restoreHull(16);
 assert.equal(a.player.keystone,6);
 const before=t.hp;
 a.damagePlayer(10);
 assert.equal(a.player.keystone,0);
 assert.ok(t.hp<before);
});

function milestoneArena(id,count,mode='campaign'){
 const a=arena(id,{ascension:15,path:ascensions[id].paths[0][0],fireRate:1,
   skillShield:0,natureDroneCharges:2,natureDroneCap:2,charge:0});
 a.hud={};a.indicateUnavailable=()=>{};
 a.core.color=dashForms[id].color;
 a.build=Object.keys(PERK_MAX_RANK).filter(t=>perkOwner(t)===id).slice(0,count);
 if(mode==='survival')a.survival={wave:6};
 a.blackHole={...enemy(160),inactive:!!a.survival};
 a.natureDrones=[{x:90,y:90,hp:20,maxHp:40,attackTimer:2,healTimer:2,type:'support'}];
 a.elementalSummons=[];
 return a;
}

test('both modes apply the 4/7 and 8/11 cast effects for every core, with no early unlock',()=>{
 for(const id of Object.keys(dashForms))for(const mode of ['campaign','survival']){
  for(const [key,limit] of [['E',4],['Q',8]]){
   const a=milestoneArena(id,limit-1,mode);
   a.castExclusive(key);
   assert.equal(a.skillFx.length,0);
   assert.equal(a.enemies[0].hp,1000);
  }
  for(const n of [4,6,7,10]){
   const a=milestoneArena(id,n,mode),t=a.enemies[0],enhanced=n>=7;
   a.castExclusive('E');
   assert.ok(a.skillFx.some(f=>f.type==='dashEffect'&&f.boost===enhanced),id);
   switch(id){
    case 'corvus':
     a.castRavenVeil();
     assert.equal(a.player.skillActive,1.8);
     a.perfectCounter();
     assert.equal(a.player.crows,enhanced?3:2);
     assert.equal(t.hp,enhanced?920:960);
     break;
    case 'ember':assert.equal(t.heat,enhanced?0:3);assert.ok(t.burn>0);break;
    case 'frost':assert.equal(t.frozen,2);assert.equal(a.bullets.length,enhanced?(a.survival?4:8):0);break;
    case 'flash':assert.equal(a.player.charge,100);assert.equal(t.hp<1000,enhanced);break;
    case 'nature':assert.equal(t.vineBound,2);assert.equal(a.natureDrones[0].healTimer,enhanced?0:2);break;
    case 'elemental':assert.equal(Object.keys(t.elementalEffects).length,enhanced?4:2);break;
    case 'vengeance':assert.equal(t.bleedStacks,2);assert.equal(a.player.debt||0,enhanced?15:0);break;
    case 'remielle':assert.equal(t.lumineStacks,2);assert.equal(a.skillMissiles.length,enhanced?(a.survival?2:4):0);break;
    case 'nova':assert.equal(t.aetherRendStacks,4);assert.equal(t.hp<1000,enhanced);break;
   }
   if(a.survival)assert.equal(a.blackHole.hp,1000);
  }
  for(const n of [8,10,11]){
   const a=milestoneArena(id,n,mode),t=a.enemies[0],enhanced=n===11;
   a.castExclusive('Q');
   const fx=type=>a.skillFx.find(f=>f.type===type);
   switch(id){
    case 'corvus':
     a.castNevermore();
     assert.equal(a.player.sovereign,10);
     assert.equal(a.player.lastOmen,enhanced);
     break;
    case 'ember':a.stepCastField(fx('afterburn'),1,true);assert.equal(t.burn>0,enhanced);assert.ok(t.hp<1000);break;
    case 'frost':assert.equal(t.frozen>0,enhanced);assert.equal(t.fracture,enhanced?0:2);break;
    case 'flash':assert.equal(fx('thunderhead').left,enhanced?6:3);break;
    case 'nature':assert.equal(a.skillFx.filter(f=>f.garden).length,enhanced?2:1);assert.equal(a.natureDrones[0].hp,enhanced?32:20);break;
    case 'elemental':assert.equal(Object.keys(t.elementalEffects).length,enhanced?4:2);assert.ok(t.hp<1000);break;
    case 'vengeance':assert.equal(fx('bloodHost').count,enhanced?4:2);assert.equal(t.bleedStacks||0,enhanced?2:0);break;
    case 'remielle':assert.equal(a.skillMissiles.length,enhanced?10:5);assert.equal(t.lumineStacks||0,enhanced?1:0);break;
    case 'nova':assert.equal(t.aetherRendStacks,enhanced?10:5);assert.equal(!!fx('eclipse'),enhanced);break;
   }
   if(a.survival)assert.equal(a.blackHole.hp,1000);
  }
 }
});

test('a blocked cast or an early Aether recast never duplicates a milestone',()=>{
 const a=milestoneArena('nova',11);
 a.player.skillCooldown=5;
 a.useCoreSkill();
 assert.equal(a.skillFx.length,0);
 a.player.skillCooldown=0;
 a.useCoreSkill();
 assert.equal(a.enemies[0].aetherRendStacks,4);
 a.useCoreSkill();
 assert.equal(a.enemies[0].aetherRendStacks,4);
 a.energy=100;
 a.resolveUltimateCast();
 const count=a.skillFx.filter(f=>f.type==='eclipse').length;
 assert.equal(count,2);
 a.castUltimate();
 assert.equal(a.skillFx.filter(f=>f.type==='eclipse').length,count);
});

test('Nature gets enhanced E even when recharging an already complete formation',()=>{
 const a=milestoneArena('nature',7);
 a.player.natureDroneCap=1;
 a.useCoreSkill();
 assert.equal(a.natureDrones[0].healTimer,0);
 assert.equal(a.player.natureDroneCharges,1);
 assert.equal(a.enemies[0].vineBound,2);
 a.player.natureDroneCharges=0;
 a.natureDrones[0].healTimer=4;
 a.useCoreSkill();
 assert.equal(a.natureDrones[0].healTimer,4);
});

test('new Nature support and drone passives operate on combat events',()=>{
 const a=milestoneArena('nature',0);
 const [t]=a.enemies,[d]=a.natureDrones;
 Object.assign(a.player,{sporeBurst:1,taproot:1,sapReturn:1,natureDroneChargeTimer:4});
 Object.assign(d,{angle:0,healTimer:0});
 a.updateAlliedDrones(.1);
 near(a.player.natureDroneChargeTimer,3.3);
 assert.equal(t.vineBound,1);
 for(let i=0;i<4;i++)a.applyDamage(t,1,'#fff',false,'',false,{natureDroneShot:true});
 assert.ok(t.hp<990);
 assert.equal(a.player.relicState.spores,0);
});

test('Auralis cooldowns limit Lumox shield and energy, while dash and Q preserve resources',()=>{
 const a=milestoneArena('remielle',11);
 Object.assign(a.player,{morningStar:1,haloMend:1,auralisTailwind:1,dawnAfterimage:1,skillCooldown:4,skillShield:5,skillShieldMax:20,skillShieldHp:10});
 const t=a.enemies[0];
 for(let i=0;i<3;i++)a.applyLumineBuildup(t,4);
 assert.equal(a.energy,3);
 assert.equal(a.player.skillShieldHp,13);
 a.castDashForm();
 assert.equal(a.player.skillCooldown,3);
 a.energy=100;
 a.resolveUltimateCast();
 assert.ok(a.player.voidflares>=1);
});

test('Prismatic Detonation has an independent cooldown per target and no recursive trigger',()=>{
 const a=milestoneArena('elemental',0);
 Object.assign(a.player,{voidWeaponPassive:'prism-paradox',voidWeaponRank:5});
 a.coreMedia={signatures:null};
 const t=a.enemies[0];
 t.elementalEffects={FIRE:8,FROST:8};
 const hit=()=>a.applyDamage(t,1,'#fff',false,'ELEMENTAL AUTO ATTACK');
 hit();
 assert.equal(t.detonationCd,2.5);
 const before=t.hp;
 hit();
 assert.ok(t.hp>before-2);
 a.tickReaction(t,2.5);
 hit();
 assert.ok(t.hp<before-40);
});

test('crowd splash is smaller than primary Heat and Instability hits',()=>{
 for(const id of ['ember','nova']){
  const a=milestoneArena(id,0,'survival'),[t]=a.enemies,other=enemy(145);
  a.enemies.push(other);
  if(id==='ember')a.heatHit(t,5);
  else{
   t.aetherRendStacks=10;
   a.ascendedHit(t,'AETHER TWIN BEAM');
   const hp=other.hp;
   a.ascendedHit(t,'AETHER TWIN BEAM');
   assert.equal(other.hp,hp);
  }
  assert.ok(other.hp<1000&&other.hp>t.hp);
 }
});

test('Fracture cannot hit the same singularity again with the shards it emitted',()=>{
 const a=milestoneArena('frost',0);
 a.enemies=[];
 a.fractureHit(a.blackHole,5);
 assert.equal(a.bullets.length,4);
 const health=a.blackHole.hp;
 a.projectiles(.01);
 assert.equal(a.blackHole.hp,health);
});

test('a full Auralis signature volley has a cooldown separate from Lumox',()=>{
 const a=milestoneArena('remielle',0),[t]=a.enemies;
 Object.assign(a.player,{voidWeaponPassive:'last-light-first-dawn',voidWeaponRank:5});
 const count=()=>a.skillMissiles.filter(m=>m.extraPierce).length;
 a.applyLumineBuildup(t,4);
 assert.equal(count(),6);
 a.applyLumineBuildup(t,4);
 assert.equal(count(),6);
 assert.equal(a.player.voidflares,2);
 a.tickPerkTimers(a.player,1.25);
 a.applyLumineBuildup(t,4);
 assert.equal(count(),12);
});

function corvusArena(options={},count=0){
 const a=arena('corvus',{skillActive:0,sovereign:0,siphonTime:0,veilWindow:0,...options});
 a.core.color='#c794ff';
 a.hud={};
 a.indicateUnavailable=()=>{};
 a.build=Object.keys(PERK_MAX_RANK).filter(t=>perkOwner(t)==='corvus').slice(0,count);
 a.compactEffectsByLife=list=>{
  let w=0;
  for(const f of list)if(f.life>0)list[w++]=f;
  list.length=w;
 };
 a.advance=seconds=>{
  for(let rest=seconds;rest>1e-8;rest-=.02)a.updateCoreSkill(Math.min(.02,rest));
 };
 return a;
}
function closeValue(value,expected){
 assert.ok(Math.abs(value-expected)<1e-7,value+' should equal '+expected);
}

test('Every Corvus swing hits the whole circle once, with one crow for multiple third-swing edge hits',()=>{
 const a=corvusArena();
 const front=enemy(),edge=enemy(260),outer=enemy(300),rear=enemy(50),side=enemy(100,300),far=enemy(301);
 a.enemies=[front,edge,outer,rear,side,far];
 assert.equal(a.fire(),1);
 assert.equal(front.hp,981);
 assert.equal(rear.hp,1000-19*.75);
 assert.equal(edge.hp,1000-19*1.25*.75);
 assert.equal(side.hp,edge.hp);
 a.fire();
 const two=19+21*1.03,three=two+33*1.06;
 closeValue(front.hp,1000-two);
 closeValue(rear.hp,1000-two*.75);
 closeValue(side.hp,1000-two*1.25*.75);
 assert.equal(a.player.crows,0);
 a.fire();
 closeValue(rear.hp,1000-three*.75);
 closeValue(front.hp,1000-three);
 closeValue(outer.hp,1000-three*1.25*.75);
 assert.equal(edge.hp,outer.hp);
 assert.equal(side.hp,edge.hp);
 assert.equal(far.hp,1000);
 const slashes=a.skillFx.filter(f=>f.type==='reapingArc');
 assert.deepEqual(Array.from(slashes,f=>f.sign),[1,-1,1]);
 assert.ok(slashes.every(f=>f.half===Math.PI&&f.radius===200&&f.max>=.3&&f.max<=.4));
 assert.equal(a.player.crows,1);
});

test('Dread Reaper repeats at 80% on the original target and 60% on others after aim changes',()=>{
 const a=corvusArena({swingCount:2,path:'Dread Reaper',ascension:15});
 const first=enemy(265),next=enemy(280);
 a.enemies=[next,first];
 const edge=20*(1.65*1.25+.45);
 a.reapCrescent(first,0,a.applyDamage);
 closeValue(first.hp,1000-edge);
 closeValue(next.hp,1000-edge*.75);
 a.reapCrescent(next,0,a.applyDamage);
 const before=[first.hp,next.hp];
 a.advance(.34);
 closeValue(before[0]-first.hp,edge*.80*1.06);
 closeValue(before[1]-next.hp,edge*.60*1.06);
 for(const t of [first,next])assert.equal(t.ravenBrandStacks,2);
});

test('Corvus mirrors use each target’s slash damage and never apply an extra Brand',()=>{
 const a=corvusArena({sideCannons:1});
 const first=enemy(140),other=enemy(188);
 a.enemies=[first,other];
 a.fire();
 a.reapCrescent(first,0,a.applyDamage,true);
 a.advance(.2);
 const total=19*(1+(1+2*.25)*1.03);
 closeValue(first.hp,1000-total);
 closeValue(other.hp,1000-total*.75);
 for(const t of [first,other])assert.equal(t.ravenBrandStacks,1);
});

test('Corvus phantoms only siphon with a connecting third swing and share its cap',()=>{
 for(const sideCannons of [1,2]){
  const a=corvusArena({sideCannons,hp:30,damage:10});
  a.fire();
  assert.equal(a.skillFx.filter(f=>f.type==='repeatCut').length,2*sideCannons);
  a.advance(.1);
  closeValue(a.enemies[0].hp,1000-9.5*(1+.25*1.03));
  a.advance(.45);
  const phantoms=.25*2*sideCannons;
  // Phantoms benefit from the new stack applied by the preceding swing.
  const first=9.5*(1+phantoms*1.03),second=10.5*(1.03+phantoms*1.06);
  const third=16.5*(1.06+phantoms*1.09);
  closeValue(a.enemies[0].hp,1000-first);
  a.fire();
  a.advance(.55);
  closeValue(a.player.hp,30+(first+second)*.012);
  a.fire();
  a.advance(1);
  closeValue(a.player.hp,30+(first+second+third)*.012+16.5*.096*(1.06+phantoms*1.09*.30));
  a.player.swingCount=2;
  a.enemies=[enemy(275),enemy(280)];
  const before=a.player.hp;
  a.fire();
  a.advance(.6);
  closeValue(a.player.hp,before+2.4+1.75*16.5*1.25*(1+phantoms*1.03)*.012);
  assert.equal(a.player.swingHeals.length,0);
  assert.equal(a.player.crows,1);
 }
 const a=corvusArena({hp:50,swingCount:2});
 a.enemies[0].hp=1;
 a.fire();
 closeValue(a.player.hp,50+.012+.096);
});

test('Corvus rejects repairs, level healing, Second Wind and overheal conversion from external sources',()=>{
 const a=corvusArena({hp:32,secondWind:1,lifeSiphon:10,repairMatrix:3,voidWeaponPassive:'general-eternal-keystone'});
 a.roomCombatStats={healingReceived:0};
 a.damagePlayer(5);
 assert.equal(a.player.hp,27);
 a.killEnemy(a.enemies[0]);
 assert.equal(a.player.hp,27);
 assert.ok(!a.player.siphonCd);
 assert.equal(a.restoreHull(500),0);
 assert.ok(!a.player.keystone&&!a.player.secondWindCd);
 Object.assign(a,{level:4,xp:0,xpNext:1,levelUpsPending:0,coreEvolutionQueue:[],state:'paused'});
 runInNewContext(runtimeFile('progression/leveling'),a);
 a.gainXP(1);
 assert.equal(a.player.hp,27);
 assert.equal(a.player.maxHp,118);
 assert.doesNotMatch(a.coreEvolutionQueue[0].growth,/restore/);
 Object.assign(a,{cleared:0,currentWorld:-1,world:()=>({rooms:20}),enterRoom(){},saveRunCheckpoint(){},hideModal(){}});
 runInNewContext(runtimeFile('campaign/portals'),a);
 a.finishPortalRoomNow();
 assert.equal(a.player.hp,27);
 assert.equal(a.roomCombatStats.healingReceived,0);
});

test('Corvus Grudge keeps fractional wounds across healing and ignores non-enemy damage',()=>{
 const a=corvusArena({swingCount:2});
 a.damagePlayer(3);
 a.fire();
 closeValue(a.player.hp,97+33*.012+2.4);
 a.player.inv=0;
 a.damagePlayer(10,false);
 assert.equal(a.player.crows,0);
 closeValue(a.player.grudge,.6);
 a.player.inv=0;
 a.damagePlayer(2);
 assert.equal(a.player.crows,1);
 closeValue(a.player.grudge,0);
});

test('Veil blocks once and powers one finisher, and Grudge counts only the HP lost',()=>{
 const a=corvusArena({hp:60});
 a.useCoreSkill();
 assert.equal(a.player.skillCooldown,12);
 a.advance(.49);
 a.damagePlayer(30);
 const afterCounter=60+2.4+40*.012;
 closeValue(a.player.hp,afterCounter);
 assert.equal(a.enemies[0].hp,960);
 assert.equal(a.player.crows,2);
 assert.equal(a.player.siphonTime,5);
 a.damagePlayer(10);
 const wounded=afterCounter-6;
 closeValue(a.player.hp,wounded);
 assert.equal(a.player.crows,3);
 closeValue(a.player.grudge,.2);
 a.advance(.71);
 assert.equal(a.player.skillActive,0);
 closeValue(a.player.siphonTime,4.29);
 a.fire();a.fire();
 closeValue(a.player.hp,wounded+(19+21*1.03)*.012);
 a.fire();
 closeValue(a.player.hp,wounded+(19+21*1.03+33*1.06)*.012+4.8);
 assert.equal(a.player.siphonTime,0);
 a.fire();a.fire();a.fire();
 closeValue(a.player.hp,wounded+1.2+4.8);
 a.advance(1);
 a.fire();a.fire();a.fire();
 closeValue(a.player.hp,wounded+1.2+4.8+73*1.09*.012+2.4);
});

test('A missed Veil grants no siphon bonus, and an unspent counter expires without refreshing',()=>{
 const a=corvusArena({hp:60,swingCount:2});
 a.useCoreSkill();
 a.advance(.5);
 a.damagePlayer(10);
 closeValue(a.player.hp,54);
 a.advance(.7);
 assert.equal(a.player.siphonTime,0);
 a.fire();
 closeValue(a.player.hp,54+2.4+33*.012);
 const b=corvusArena({hp:60,swingCount:2});
 b.useCoreSkill();b.damagePlayer(20);
 b.enemies=[];
 b.reapCrescent(null,0,b.applyDamage);
 assert.equal(b.player.siphonTime,5);
 b.advance(5);
 assert.equal(b.player.siphonTime,0);
 b.enemies=[enemy()];
 b.fire();
 closeValue(b.player.hp,60+2.4+40*.012+2.4+33*.012);
});

test('A perfect counter readies Siphon early and a flurry cannot spend it twice',()=>{
 const a=corvusArena({hp:20,swingCount:2});
 a.fire();
 closeValue(a.player.hp,20+2.4+33*.012);
 a.advance(.1);
 assert.ok(a.player.reapCooldown>0);
 a.useCoreSkill();
 a.damagePlayer(5);
 assert.equal(a.player.reapCooldown,0);
 for(let i=0;i<12;i++)a.fire();
 const firstFlurry=20+2.4+2.4+4.8+1.1*1.2;
 closeValue(a.player.hp,firstFlurry);
 assert.equal(a.player.siphonTime,0);
 a.advance(.99);
 a.fire();a.fire();a.fire();
 closeValue(a.player.hp,firstFlurry+73*1.09*.012);
 a.advance(.01);
 a.fire();a.fire();a.fire();
 closeValue(a.player.hp,firstFlurry+1.2+2.4);
});

test('Night Watch leaves a vulnerable interval even with maximum cooldown reduction',()=>{
 const a=corvusArena({nightWatch:true,skillLevel:3,cooldownReduction:3,
  voidWeaponPassive:'funeral-eclipse',voidWeaponRefinementLevel:2},7);
 a.useCoreSkill();a.damagePlayer(25);
 closeValue(a.player.skillCooldown,3.54);
 a.advance(1.8);
 assert.equal(a.player.skillActive,0);
 a.useCoreSkill();
 assert.equal(a.player.veilWindow,0);
 a.damagePlayer(25);
 closeValue(a.player.hp,75);
});

test('Corvus Retribution uses the triggering Brand and leaves a three-second slow at level 5',()=>{
 const a=corvusArena({crows:5,hp:50,ascension:5});
 a.fire();
 assert.equal(a.player.crows,0);
 closeValue(a.player.hp,50+19*.012);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive').length,5);
 a.advance(.55);
 closeValue(a.enemies[0].hp,1000-19-(5*14+48)*1.03);
 assert.equal(a.enemyMoveFactor(a.enemies[0],0),.7);
 a.advance(3);
 assert.equal(a.enemyMoveFactor(a.enemies[0],0),1);
});

test('Corvus Dread Reaper repeats the third enhanced edge and shares the bonus with phantoms',()=>{
 const a=corvusArena({path:'Dread Reaper',ascension:15,sideCannons:1,swingCount:2,hp:40});
 a.enemies=[enemy(280)];
 a.fire();
 const edge=20*(1.65*1.25+.45);
 closeValue(a.enemies[0].hp,1000-edge);
 closeValue(a.player.hp,40+2.4+edge*.012);
 a.advance(.2);
 closeValue(a.enemies[0].hp,1000-edge*(1+.5*1.03));
 a.advance(.2);
 closeValue(a.enemies[0].hp,1000-edge*(1+1.3*1.03));
 assert.equal(a.player.crows,2);
 closeValue(a.player.hp,40+2.4+edge*(1+1.3*1.03)*.012);
});

test('Corvus Raven Matriarch shields at seven crows, retains two and splashes with every dive',()=>{
 const a=corvusArena({path:'Raven Matriarch',ascension:15});
 a.gainCrow(9);
 assert.equal(a.player.crows,7);
 a.damagePlayer(10);
 closeValue(a.player.hp,91.4);
 a.enemies.push(enemy(155));
 a.fire();
 assert.equal(a.player.crows,2);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive').length,7);
 a.advance(.55);
 // Seven dives split 4/3. Every dive splashes both hulls for 30% ATK,
 // with 5% ATK of Brand splash on the neighboring hull only.
 closeValue(a.enemies[0].hp,1000-19-(48+7*6+4*14+3)*1.03);
 closeValue(a.enemies[1].hp,1000-19*.75-(48+7*6+3*14+4)*1.03);
});

test('Corvus Funeral Eclipse returns once per target and doubles its execution below 25% HP',()=>{
 const a=corvusArena({voidWeaponPassive:'funeral-eclipse',swingCount:2,scytheBonus:.18});
 a.fire();
 a.advance(.42);
 closeValue(a.enemies[0].hp,1000-33*1.18-18*1.03);
 a.advance(.5);
 closeValue(a.enemies[0].hp,1000-33*1.18-36*1.03);
 const b=corvusArena({voidWeaponPassive:'funeral-eclipse',crows:5});
 b.enemies.push({...enemy(152),hp:300});
 b.fire();
 b.advance(.7);
 closeValue(b.enemies[0].hp,1000-19-(3*14+2+48+36)*1.03);
 closeValue(b.enemies[1].hp,300-19*.75-(2*14+3+48+72)*1.03);
});

test('Corvus Nevermore spends crows, extends reach, auto-dives new crows and finishes once after eight seconds',()=>{
 const a=corvusArena({hp:50,crows:3});
 a.energy=100;
 const t=enemy(355),rear=enemy(-40);
 a.enemies=[t,rear];
 a.resolveUltimateCast();
 assert.equal(a.energy,0);
 assert.equal(a.player.crows,0);
 closeValue(t.hp,1000-90-54);
 closeValue(a.fire(),1/1.35);
 closeValue(rear.hp,1000-144-19*.75);
 closeValue(a.player.hp,51.2);
 a.gainCrow();
 assert.equal(a.player.crows,0);
 a.advance(.5);
 // The wave divides 3/2. This swing branded both before impact.
 closeValue(rear.hp,1000-144-19*.75-(20+3*14)*1.03);
 closeValue(t.hp,1000-144-19*1.25-2*14*1.03);
 a.advance(7.5);
 assert.equal(a.player.sovereign,0);
 a.advance(.5);
 closeValue(t.hp,1000-144-19*1.25-(2*14+48)*1.03-60);
 // Six sustained dives land before the Brand expires, two after.
 closeValue(rear.hp,1000-144-19*.75-(20+3*14+48+6*14)*1.03-60-2*12);
 assert.equal(a.scytheReach(),200);
});

test('Nevermore, Retribution and accelerated phantom attacks cannot multiply siphon healing',()=>{
 for(const path of ['Dread Reaper','Raven Matriarch']){
  const a=corvusArena({hp:25,damage:40,path,ascension:15,sideCannons:2,crows:5});
  a.enemies=Array.from({length:8},(_,i)=>({...enemy(262+3*i),hp:1e6,maxHp:1e6}));
  // Measure permanent drain separately from the once-per-second Siphon.
  let drained=0;
  const lifesteal=a.corvusLifesteal;
  a.corvusLifesteal=damage=>{
   const before=a.player.hp;
   lifesteal(damage);
   drained+=a.player.hp-before;
  };
  for(let i=1;i<=18;i++){
   if(i===7)a.castNevermore();
   a.fire();a.advance(.25);
   // Third strikes land every .75s, so only swings 3, 9 and 15 can siphon.
   closeValue(a.player.hp-drained,25+2.4*Math.floor((i+3)/6));
  }
  a.advance(1);
  assert.ok(drained>0&&drained<=6.5*1.2);
  closeValue(a.player.hp-drained,25+3*2.4);
 }
});

test('High attack speed cannot outheal sustained hits even with a full crowd on the edge',()=>{
 for(const path of ['Dread Reaper','Raven Matriarch']){
  const a=corvusArena({path,damage:35,fireRate:10,sideCannons:2,ascension:15,armor:0});
  a.enemies=Array.from({length:8},(_,i)=>({...enemy(262+3*i),hp:1e6,maxHp:1e6}));
  Object.assign(a.player,{carrionCall:1,mourningBell:1,vigil:1,blackRain:1});
  a.activeCompanion=()=>getCompanion('solace');
  a.roomCombatStats={healingReceived:0};
  a.castNevermore();
  let delay=0;
  for(let frame=0;frame<400;frame++){
   if(frame%50===0)a.damagePlayer(10);
   if(delay<=0)delay+=a.fire();
   delay-=.02;
   a.player.inv=Math.max(0,a.player.inv-.02);
   a.updateCoreSkill(.02);
  }
  assert.ok(a.player.swingCount>=100);
  // Eight finishers plus the opening drain allowance and eight refills.
  const limit=(8*2+9*1.5)*1.4*1.25;
  assert.ok(a.roomCombatStats.healingReceived>0&&a.roomCombatStats.healingReceived<=limit);
  assert.ok(a.player.hp<=20+limit);
 }
});

test('Corvus level 20 has two independent hunters and The Last Omen releases five final dives',()=>{
 const a=corvusArena({ascension:20},11);
 a.energy=100;
 a.resolveUltimateCast();
 assert.equal(a.player.sovereign,10);
 a.advance(.8);
 closeValue(a.enemies[0].hp,1000-90-5*12-2*20);
 a.advance(9.55);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive').length,5);
});

test('Corvus leaves a stationary rift on each dash with or without Featherstep',()=>{
 for(const count of [0,1,3]){
  const a=corvusArena({dashCharges:2,extraDashChargeRank:1},count);
  Object.assign(a,{shootCd:10,toastTimer:0});
  runInNewContext(runtimeFile('loop/passives'),a);
  a.performDash();
  const rift=a.dashTrails[0];
  assert.equal(a.player.x,186);
  assert.equal(rift.max,.72);
  a.updatePassiveAttacks(.1);
  assert.equal(rift.x,100);
  assert.equal(rift.y,100);
  closeValue(rift.life,.62);
  a.movement.headingX=0;
  a.movement.headingY=-1;
  a.performDash();
  a.updatePassiveAttacks(.1);
  const next=a.dashTrails[1];
  assert.equal(a.player.y,14);
  assert.equal(next.x,186);
  assert.equal(next.y,100);
  assert.equal(a.skillFx.filter(f=>f.type==='featherstep').length,count?2:0);
  a.updatePassiveAttacks(.55);
  assert.deepEqual(a.dashTrails,[next]);
  a.updatePassiveAttacks(.1);
  assert.equal(a.dashTrails.length,0);
 }
});

test('Corvus dash awards at most one crow and the invisible path still damages each enemy once',()=>{
 const a=corvusArena({},3);
 a.enemies=[enemy(60,128),enemy(70,130)];
 a.corvusDash(20,100);
 assert.equal(a.player.crows,0);
 a.advance(1.3);
 for(const t of a.enemies)t.y=100;
 a.corvusDash(20,100);
 assert.equal(a.player.crows,1);
 a.advance(1.3);
 for(const t of a.enemies)assert.equal(t.hp,987);
});

test('Corvus can counter a distant shot after a checkpoint without striking unrelated distant ships',()=>{
 const a=corvusArena();
 Object.assign(a,{shotContact,hardModeActive:()=>false,challengeModifier:null});
 runInNewContext([runtimeFile('loop/enemies'),runtimeFile('loop/hostileShots')].join('\n'),a);
 const shooter={...enemy(415),id:'shooter',role:'shooter',cd:0,speed:0,frozen:0};
 a.enemies=[shooter,enemy(160),enemy(390)];
 a.updateEnemyFleet(.01);
 assert.equal(a.enemyShots.length,1);
 // Campaign checkpoints restore the ships and their shots separately.
 a.enemyShots=JSON.parse(JSON.stringify(a.enemyShots));
 a.enemies=JSON.parse(JSON.stringify(a.enemies));
 a.updateHostileShots(2.45,null);
 assert.equal(a.player.hp,100);
 a.useCoreSkill();
 a.updateHostileShots(.3,null);
 assert.equal(a.enemyShots.length,0);
 assert.equal(a.player.hp,100);
 assert.equal(a.player.crows,2);
 assert.deepEqual(a.enemies.map(t=>t.hp),[960,960,1000]);
 assert.equal(a.skillFx.filter(f=>f.type==='hunterCut').length,1);
 const cut=a.skillFx.find(f=>f.type==='counterCut');
 closeValue(cut.angle,Math.atan2(shooter.y-a.player.y,shooter.x-a.player.x));
 closeValue(cut.distance,a.dist(a.player,a.enemies[0]));
});

test('Perfect Reversal reaches a boss at 440 px, respects the local hit and skips invalid sources',()=>{
 for(const [distance,damage] of [[150,80],[280,80],[440,80],[441,0]]){
  const a=corvusArena({},7);
  a.blackHole={...enemy(100+distance),r:24};
  a.useCoreSkill();
  a.damagePlayer(30,true,'singularity');
  assert.equal(a.blackHole.hp,1000-damage);
  assert.equal(a.enemies[0].hp,920);
  assert.equal(a.player.crows,3);
 }
 for(const sourceId of ['gone','inactive',undefined]){
  const a=corvusArena();
  a.enemies=[{...enemy(415),id:'inactive',inactive:true},enemy(420)];
  a.useCoreSkill();
  a.damagePlayer(30,true,sourceId);
  assert.equal(a.player.crows,2);
  assert.deepEqual(a.enemies.map(t=>t.hp),[1000,1000]);
 }
});

test('Retribution moves the flock, slow and execution when the triggering swing kills the mark',()=>{
 const a=corvusArena({ascension:5,crows:5,voidWeaponPassive:'funeral-eclipse'});
 const weak={...enemy(),hp:1},other=enemy(405);
 a.enemies=[weak,other];
 a.fire();
 assert.ok(weak.hp<=0);
 a.enemies.shift();
 a.advance(.04);
 const flock=a.skillFx.filter(f=>f.type==='crowDive'||f.type==='retribution');
 assert.equal(flock.length,6);
 assert.ok(flock.every(f=>f.target===other));
 other.x+=30;
 a.advance(.7);
 closeValue(other.hp,1000-104-36);
 assert.equal(a.enemyMoveFactor(other,0),.7);
 assert.equal(a.player.crows,0);
});

test('Nevermore keeps the 160 px edge and restores the 200 px limit after the finisher',()=>{
 const a=corvusArena({swingCount:2});
 const inner=enemy(259),oldEdge=enemy(260),newEdge=enemy(380),far=enemy(381);
 a.enemies=[inner,oldEdge,newEdge,far];
 a.energy=100;
 a.resolveUltimateCast();
 const before=a.enemies.map(t=>t.hp);
 a.fire();
 assert.deepEqual(a.enemies.map((t,i)=>before[i]-t.hp),[33,41.25*.75,41.25*.75,0]);
 assert.equal(a.skillFx.find(f=>f.type==='reapingArc').edge,160);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive'&&f.wave).length,5);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive'&&!f.wave).length,1);
 a.advance(8.1);
 const hp=newEdge.hp;
 a.fire();
 assert.equal(newEdge.hp,hp);
 assert.equal(a.scytheReach(),200);
});

test('Dread Reaper grants two crows and one capped heal regardless of crowd size',()=>{
 const a=corvusArena({path:'Dread Reaper',hp:30,swingCount:2});
 a.enemies=Array.from({length:12},(_,i)=>enemy(262+3*i));
 a.fire();
 closeValue(a.player.hp,30+2.4+1.2);
 const edge=20*(1.65*1.25+.45);
 closeValue(a.enemies[0].hp,1000-edge);
 for(const t of a.enemies.slice(1))closeValue(t.hp,1000-edge*.75);
 assert.equal(a.player.crows,2);
});

test('auto and manual Corvus swings hit rear ships and objectives once, with one combo step per swing',()=>{
 for(const attackMode of ['auto','lmb']){
  const a=corvusArena({hp:30});
  Object.assign(a,{selectPrimaryAttackTarget,executeAutoAttack,saveData:{attackMode},shootCd:0,pick:items=>items[0]});
  a.movement.takeAim=()=>({x:-100,y:100});
  const near=enemy(50),edge=enemy(-100),far=enemy(-101),inactive={...enemy(80),inactive:true};
  a.blackHole=enemy(100,150);
  a.enemies=[near,edge,far,inactive];
  a.shoot();
  // Automatic fire prioritizes the Singularity. Manual aim picks the edge ship.
  const manual=attackMode==='lmb';
  const edgeDamage=19*1.25*(manual ? 1 : .75),wellDamage=19*(manual ? .75 : 1);
  assert.equal(near.hp,1000-19*.75);
  assert.equal(edge.hp,1000-edgeDamage);
  assert.equal(a.blackHole.hp,1000-wellDamage);
  for(const t of [near,edge,a.blackHole])assert.equal(t.ravenBrandStacks,1);
  assert.equal(inactive.hp,1000);
  assert.equal(far.hp,1000);
  assert.equal(a.energy,1);
  assert.equal(a.player.swingCount,1);
  closeValue(a.player.hp,30+(19*.75+edgeDamage+wellDamage)*.012);
  a.enemies=[far,inactive];
  a.blackHole.inactive=true;
  a.shoot();
  assert.equal(a.energy,1);
  assert.equal(a.player.swingCount,1);
  assert.equal(far.hp,1000);
 }
});

test('Gentle Light boosts Corvus self-heals while repairs remain blocked and other cores keep direct healing',()=>{
 const solace=()=>getCompanion('solace');
 const a=corvusArena({hp:50,damage:10,swingCount:2,voidWeaponPassive:'general-eternal-keystone'});
 Object.assign(a,{getCompanion,createCompanionCombatState,companionCombatState:createCompanionCombatState(),
  saveData:{companionSystemUnlocked:true,equippedCompanionId:'solace'},
  roomCombatStats:{healingReceived:0,companionHealing:0}});
 runInNewContext(runtimeFile('combat/companions'),a);
 a.updateCompanionCombat(2);
 a.fire();
 const base=16.5*(.08+.01)*1.2;
 closeValue(a.player.hp,50+base*1.25);
 closeValue(a.roomCombatStats.healingReceived,base*1.25);
 closeValue(a.roomCombatStats.companionHealing,base*.25);
 assert.equal(a.restoreHull(8),0);
 a.player.hp=a.player.maxHp;
 assert.equal(a.restoreHull(80),0);
 assert.ok(!a.player.keystone);
 const b=arena('ember',{hp:50});
 b.activeCompanion=solace;
 closeValue(b.restoreHull(8),10);
 closeValue(b.player.hp,60);
});

test('Corvus drains only actual HP and shield damage, with a shared, continuously refilling limit',()=>{
 const a=corvusArena({hp:25});
 const t={...enemy(),hp:3,shieldHp:7};
 a.applyDamage(t,900,'#fff',false,'REAPING CRESCENT');
 closeValue(a.player.hp,25.12);
 a.applyDamage(enemy(),200,'#fff',false,'COMPANION RUPTURE');
 closeValue(a.player.hp,25.12);
 a.applyDamage(enemy(),500,'#fff',false,'CROW DIVE');
 a.applyDamage(enemy(),500,'#fff',false,'RETRIBUTION');
 closeValue(a.player.hp,26.2);
 a.advance(.25);
 a.applyDamage(enemy(),500,'#fff',false,'CROW DIVE');
 closeValue(a.player.hp,26.5);
 a.advance(1);
 const burning={...enemy(),hp:5,burn:1,burnDps:100,burnFx:1,burnTick:1};
 a.tickEnemyBurn(burning,.1);
 closeValue(a.player.hp,26.56);
});

test('Carrion Call and Black Rain each raise the shared lifesteal cap and its refill rate',()=>{
 const call='CORVUS: CARRION CALL',rain='CORVUS: BLACK RAIN';
 for(const [perks,rate] of [[[],.01],[[call],.0125],[[rain],.0125],[[call,rain],.015]]){
  const a=corvusArena({maxHp:200,hp:50,damage:20});
  syncCoreRelics(a.player,perks);
  a.enemies=Array.from({length:12},(_,i)=>enemy(150+i));
  const limit=200*rate*1.2;
  a.fire();
  // The reduced hits leave room for the following dive in the same second.
  closeValue(a.player.hp,50+19*(1+11*.75)*rate*1.2);
  a.applyDamage(enemy(),500,'#fff',false,'CROW DIVE');
  closeValue(a.player.hp,50+limit);
  a.advance(.5);
  a.fire();
  closeValue(a.player.hp,50+1.5*limit);
  a.advance(2);
  a.applyDamage(enemy(),500,'#fff',false,'CROW DIVE');
  closeValue(a.player.hp,50+2.5*limit);
 }
});

test('Corvus perk bonuses track her build, including Vigil’s strict half-HP threshold',()=>{
 const a=corvusArena({hp:20});
 const perks=['CORVUS: CARRION CALL','CORVUS: BLACK RAIN','CORVUS: VIGIL','CORVUS: MOURNING BELL'];
 for(const [count,rate] of [[1,.0125],[2,.015],[4,.015],[0,.01]]){
  syncCoreRelics(a.player,perks.slice(0,count));
  a.advance(1);
  closeValue(a.corvusLifestealRate(),rate);
  a.player.hp=20;
  a.applyDamage(enemy(),20,'#fff',false,'CROW DIVE');
  closeValue(a.player.hp,20+20*rate*(count===4?1.4:1.2));
  a.player.hp=50;
  closeValue(a.corvusHealingMultiplier(),count===4?1.3:1.2);
 }
});

test('Perfect Counter heals once on the block and still empowers Siphon after a full lifesteal volley',()=>{
 const a=corvusArena({hp:20,swingCount:2,vigil:1,mourningBell:1,carrionCall:1,blackRain:1});
 a.activeCompanion=()=>getCompanion('solace');
 a.enemies=Array.from({length:8},(_,i)=>enemy(160+i));
 a.useCoreSkill();
 closeValue(a.player.hp,20);
 a.damagePlayer(100);
 closeValue(a.player.hp,20+(2+1.5)*1.4*1.25);
 a.fire();
 closeValue(a.player.hp,20+(2+1.5+4)*1.4*1.25);
 const b=corvusArena({hp:25});
 b.enemies=[];
 b.useCoreSkill();
 b.damagePlayer(100);
 closeValue(b.player.hp,27.4);
});

test('Fireball Burn scales on ships and the Singularity, and expired Burn cannot boost a new hit',()=>{
 for(const damage of [10,20]){
  const a=arena('ember',{damage});
  const t=a.enemies[0],bh=a.blackHole=enemy(320);
  a.hit('fire');
  a.bullets=[{x:bh.x,y:bh.y,type:'fire',r:6,damage,life:1,vx:0,vy:0}];
  a.projectiles(.01);
  for(const target of [t,bh]){
   near(target.burnDps,Math.max(8,damage*.6));
   near(target.burn,2.4);
   a.tickEnemyBurn(target,2.4);
   a.ignite(target);
   near(target.burnDps,8);
  }
 }
});

test('Frost arrows apply Chill, Freeze and a single Stillpoint shatter to the Singularity',()=>{
 const a=arena('frost',{voidWeaponPassive:'stillpoint',fireRate:.6,shotSpeed:400,baseShots:1});
 a.useCoreSkill();
 a.fire();
 near(a.bullets[0].damage,20*1.9);
 const t=a.blackHole=enemy(310);
 t.frostStacks=4;
 const hit=()=>{
  a.bullets=[{x:t.x,y:t.y,type:'ice',r:6,damage:10,life:1,vx:0,vy:0}];
  a.projectiles(.01);
 };
 a.player.frostEmpowerTimer=0;
 hit();
 near(t.hp,990);
 near(t.frozen,1.25);
 hit();
 near(t.hp,990-(10+20)*1.25);
 assert.equal(t.frostStacks,1);
});

test('Flash jumps 200 px at most, hits once per target and gains two more jumps with Storm Circuit',()=>{
 for(const rank of [0,1,2]){
  const a=arena('flash',{flashChainBonus:rank});
  a.enemies=[enemy(140),enemy(340),enemy(350),enemy(360),enemy(370),enemy(380),enemy(390)];
  a.fire();
  near(a.enemies[0].hp,980);
  for(const [i,t] of a.enemies.slice(1).entries())near(t.hp,i<3+rank?1000-20*.72:1000);
 }
 const a=arena('flash');
 a.enemies.push(enemy(341));
 a.fire();
 near(a.enemies[1].hp,1000);
});

test('Nature’s third attack with two drones fires the stronger ray and attack drone bolts scale independently',()=>{
 const a=arena('nature',{natureDroneCharges:2,natureDroneCap:2,natureDroneChargeTimer:0,baseShots:1});
 a.useCoreSkill();
 a.useCoreSkill();
 a.updateAlliedDrones(.3);
 near(a.bullets.find(b=>b.natureDroneShot).damage,20*.48);
 const t=a.enemies[0];
 a.fire();a.fire();a.fire();
 near(t.hp,1000-20*(3+2)*1.08);
});

test('Prism empowered Fire keeps its floor and scales both Burn stacks with ATK',()=>{
 for(const damage of [10,25]){
  const a=arena('elemental',{damage});
  const t=a.enemies[0];
  a.applyElementalStrike(t,'FIRE',damage,true);
  const before=t.hp;
  a.tickEnemyBurn(t,1);
  near(before-t.hp,2*Math.max(9,damage*.72));
 }
});

test('Crimson Surge grants the missing-HP bonus and fires three reduced-power homing blades',()=>{
 const a=arena('vengeance',{shotSpeed:400});
 a.useCoreSkill();
 a.hit('crimson',{vengeanceBlade:true});
 near(a.enemies[0].hp,1000-10*(1.20+.4*.30));
 a.hit('crimson',{vengeanceBlade:true});
 const volley=a.bullets.filter(b=>b.vengeanceBonusProjectile);
 assert.equal(volley.length,3);
 for(const b of volley)near(b.damage,20*.75);
});

test('boss curse markers count down with combat time and expire cleanly',()=>{
 const a=arena('frost',{slow:1.9,bound:1,burn:.1,frozen:.25});
 a.updateCoreSkill(.5);
 assert.equal(a.player.slow,1.4);
 assert.equal(a.player.bound,.5);
 assert.equal(a.player.burn,0);
 assert.equal(a.player.frozen,0);
 a.updateCoreSkill(2);
 assert.equal(a.player.bound,0);
 assert.equal(a.player.slow,0);
});

test('Raven’s Brand applies once per basic hit in the circle, refreshes at three and expires on combat time',()=>{
 const a=corvusArena({damage:1,sideCannons:2});
 const front=enemy(),behind=enemy(25),miss=enemy(301);
 const well=a.blackHole={...enemy(300),shieldHp:100};
 a.enemies=[front,behind,miss];
 for(const stacks of [1,2,3,3]){
  a.fire();
  for(const target of [front,behind,well]){
   assert.equal(target.ravenBrandStacks,stacks);
   assert.equal(target.ravenBrandTime,6);
  }
  assert.equal(miss.ravenBrandStacks,undefined);
  a.advance(.5);
  a.reapCrescent(front,0,a.applyDamage,true);
  a.perfectCounter();
  assert.equal(front.ravenBrandStacks,stacks);
  closeValue(front.ravenBrandTime,5.5);
 }
 a.advance(5.49);
 assert.equal(a.ravenBrandStacks(well),3);
 a.advance(.01);
 for(const t of [front,behind,well]){
  assert.equal(t.ravenBrandTime,0);
  assert.equal(t.ravenBrandStacks,0);
 }
 a.fire();
 assert.equal(front.ravenBrandStacks,1);
});

test('Brand shreds current effective DEF before shields without mutating armor or double counting',()=>{
 const a=corvusArena();
 const t=a.enemies[0];
 t.armor=20;
 a.survival={wave:3};
 a.fire();
 closeValue(t.hp,1000-19*.8);
 closeValue(a.enemyDamageFactor(t),.83);
 a.fire();a.fire();a.fire();
 assert.equal(t.armor,20);
 closeValue(a.enemyDamageFactor(t),.89);
 t.armor=30;
 t.shieldHp=100;
 closeValue(a.applyDamage(t,100,'#fff',false,'COMPANION ECHO · SONIC PULSE'),79);
 closeValue(t.shieldHp,21);
 a.survival=null;
 closeValue(a.enemyDamageFactor(t),.79);
 t.armor=2;
 closeValue(a.enemyDamageFactor(t),1.07);
 t.armor=0;
 closeValue(a.enemyDamageFactor(t),1.09);
 a.advance(6);
 closeValue(a.enemyDamageFactor(t),1);
 t.armor=30;
 a.survival={wave:4};
 closeValue(a.enemyDamageFactor(t),.70);
 assert.equal(t.armor,30);
});

test('Retribution distributes the flock by Brand count, breaking ties by aim and ignoring invalid targets',()=>{
 const a=corvusArena({crows:5});
 const aimed=enemy(225),near=enemy(130),far=enemy(540),outside=enemy(541),inactive=enemy(460);
 const well=a.blackHole=enemy(90);
 inactive.inactive=true;
 a.enemies=[aimed,near,far,outside,inactive,enemy(380)];
 for(const t of [aimed,near])a.brandTarget(t);
 for(const t of [far,outside,inactive])for(let i=0;i<3;i++)a.brandTarget(t);
 a.fire();
 const dives=a.skillFx.filter(f=>f.type==='crowDive');
 const ordered=[far,aimed,near,well,far];
 assert.equal(dives.length,ordered.length);
 ordered.forEach((expected,i)=>assert.equal(dives[i].target,expected));
 const finish=a.skillFx.find(f=>f.type==='retribution');
 assert.equal(finish.target,far);
 assert.equal(finish.radius,160);
 far.hp=0;
 a.advance(.02);
 assert.equal(finish.target,near);
 assert.equal(finish.radius,144);
 assert.equal(dives[0].target,near);
 assert.equal(dives[4].target,aimed);
});

test('each Brand increases dive, splash damage, and actual splash and finishing radii',()=>{
 for(const stacks of [0,1,2,3]){
  const a=corvusArena({ascension:5});
  const mark=enemy(150);
  const neighbor=d=>({...enemy(150+d),r:0});
  const splash=52+8*stacks,reach=112+16*stacks;
  const inside=neighbor(splash),outside=neighbor(splash+1);
  const edge=neighbor(reach),miss=neighbor(reach+1);
  a.enemies=[mark,inside,outside,edge,miss];
  for(let n=0;n<stacks;n++)a.brandTarget(mark);
  a.retribution(mark,5);
  a.advance(.4);
  closeValue(mark.hp,1000-5*(12+2*stacks)*(1+.03*stacks));
  closeValue(inside.hp,1000-5*stacks);
  closeValue(outside.hp,1000);
  a.advance(.1);
  const slash=44+4*stacks;
  closeValue(mark.hp,1000-(5*(12+2*stacks)+slash)*(1+.03*stacks));
  closeValue(edge.hp,1000-slash);
  closeValue(miss.hp,1000);
  assert.equal(a.skillFx.find(f=>f.type==='greatScythe').radius,reach);
  assert.equal(a.skillFx.find(f=>f.type==='shadowField').radius,reach);
 }
});

test('Retribution respects Pale Moon, new edge crows and expiring Brands without boosting Nevermore dives',()=>{
 const a=corvusArena({crows:5,swingCount:2,paleMoon:1});
 const t=enemy(265);
 a.enemies=[t];
 a.fire();
 assert.equal(a.player.crows,1);
 assert.equal(a.skillFx.find(f=>f.type==='retribution').radius,168);
 t.ravenBrandTime=.1;
 a.advance(.5);
 closeValue(t.hp,1000-33*1.25-5*12-60);
 assert.equal(a.skillFx.find(f=>f.type==='greatScythe').radius,152);
 a.player.sovereign=5;
 a.brandTarget(t);
 const before=t.hp;
 a.gainCrow();
 a.advance(.4);
 closeValue(t.hp,before-20*1.03);
});

test('Nevermore launches a full wave at zero Grudge and splashes only within the impact radius',()=>{
 for(const [path,count] of [['Dread Reaper',5],['Raven Matriarch',7]]){
  const a=corvusArena({path,crows:0});
  // Keep the splash witnesses outside the 440 px acquisition range.
  const focus=enemy(540),hit={...enemy(592),r:0},miss={...enemy(593),r:0};
  a.enemies=[focus,hit,miss];
  a.energy=100;
  a.resolveUltimateCast();
  const dives=a.skillFx.filter(f=>f.type==='crowDive');
  assert.equal(dives.length,count);
  assert.ok(dives.every(f=>f.target===focus));
  a.advance(.55);
  closeValue(focus.hp,1000-count*12);
  closeValue(hit.hp,1000-count*6);
  closeValue(miss.hp,1000);
  assert.ok(!a.skillFx.some(f=>f.type==='retribution'||f.type==='greatScythe'));
  assert.equal(a.player.crows,0);
 }
});

test('Q favors marked hulls, triggers one finisher per mark, and limits overlapping hits and energy',()=>{
 const a=corvusArena({ascension:5,mourningBell:1,voidWeaponPassive:'funeral-eclipse'});
 const one=enemy(150),three=enemy(172),plain=enemy(154);
 a.enemies=[one,three,plain];
 a.brandTarget(one);
 for(let i=0;i<3;i++)a.brandTarget(three);
 a.energy=100;
 a.resolveUltimateCast();
 const wave=a.skillFx.filter(f=>f.type==='crowDive');
 assert.deepEqual(Array.from(wave,f=>f.target.x),[172,150,154,172,150]);
 assert.equal(a.energy,12);
 a.advance(.4);
 const strikes=a.skillFx.filter(f=>f.type==='retribution');
 assert.equal(strikes.length,2);
 assert.equal(strikes.find(f=>f.target===one).radius,128);
 assert.equal(strikes.find(f=>f.target===three).radius,160);
 const before=a.enemies.map(t=>t.hp);
 a.advance(.1);
 closeValue(before[0]-one.hp,48*1.03);
 closeValue(before[1]-three.hp,56*1.09);
 closeValue(before[2]-plain.hp,48);
 assert.equal(a.skillFx.filter(f=>f.type==='shadowField').length,2);
 a.advance(.25);
 closeValue(before[0]-one.hp,(48+36)*1.03);
 closeValue(before[1]-three.hp,(56+36)*1.09);
 closeValue(before[2]-plain.hp,48+36);
 assert.equal(a.energy,12);
 assert.equal(a.player.crows,0);
});

test('Nevermore wave can trigger branded targets beyond its opening burst including Singularities and splash victims',()=>{
 const a=corvusArena();
 const well=a.blackHole=enemy(525);
 const witness=enemy(575);
 a.enemies=[witness,enemy(460)];
 a.brandTarget(well);
 a.brandTarget(witness);
 a.castNevermore();
 assert.equal(well.hp,1000);
 assert.equal(a.skillFx.filter(f=>f.type==='retribution').length,0);
 a.advance(.4);
 const strikes=a.skillFx.filter(f=>f.type==='retribution');
 assert.equal(strikes.length,2);
 assert.ok(strikes.some(f=>f.target===well));
 assert.ok(strikes.some(f=>f.target===witness));
 closeValue(witness.hp,1000-3*7*1.03);
 const before=witness.hp;
 a.advance(.46);
 closeValue(before-witness.hp,48*1.03);
});

test('a branded kill on Q leaves a local finisher and sends the wave to survivors',()=>{
 const a=corvusArena({ascension:5});
 const fallen={...enemy(125),hp:10},survivor=enemy(500);
 a.enemies=[fallen,survivor];
 a.brandTarget(fallen);
 a.castNevermore();
 assert.ok(fallen.hp<=0);
 a.advance(.04);
 assert.ok(a.skillFx.filter(f=>f.type==='crowDive').every(f=>f.target===survivor));
 a.advance(.5);
 closeValue(survivor.hp,1000-5*12);
 const field=a.skillFx.find(f=>f.type==='shadowField');
 assert.equal(field.x,fallen.x);
 assert.equal(field.radius,128);
});

test('Nevermore keeps diving for eight or ten seconds with no attacks, hits or stored crows',()=>{
 for(const [perks,duration] of [[0,8],[8,10]]){
  const a=corvusArena({},perks);
  const focus=enemy(540),near=enemy(583);
  a.enemies=[focus,near];
  a.castNevermore();
  a.advance(.55);
  let hp=focus.hp,other=near.hp;
  for(let i=0;i<duration;i++){
   a.advance(.45);
   closeValue(hp-focus.hp,12);
   closeValue(other-near.hp,6);
   hp=focus.hp;other=near.hp;
   if(i<duration-1)a.advance(.55);
  }
  assert.equal(a.player.sovereign,0);
  a.advance(1.5);
  closeValue(focus.hp,hp);
  closeValue(near.hp,other);
  assert.equal(a.player.crows,0);
 }
});

test('Nevermore finds newly branded arrivals without banking dives or repeating finishers',()=>{
 const a=corvusArena({mourningBell:1});
 a.energy=0;
 a.enemies=[];
 a.castNevermore();
 a.advance(2.8);
 const target=enemy(470);
 a.enemies=[target];
 a.brandTarget(target);
 a.advance(.16);
 assert.equal(a.skillFx.filter(f=>f.type==='crowDive').length,1);
 a.advance(.7);
 assert.equal(a.energy,12);
 closeValue(target.hp,1000-(14+48)*1.03);
 const well=a.blackHole=enemy(520,230);
 a.brandTarget(well);
 a.advance(1);
 assert.equal(a.energy,12);
 closeValue(well.hp,1000-(14+48)*1.03);
 a.advance(1);
 closeValue(target.hp,1000-(14*2+48)*1.03);
 assert.equal(a.energy,12);
});

test('only hull damage starts the pilot hit accent',()=>{
 const a=arena('frost',{skillActive:3,skillShield:3,skillShieldHp:15});
 a.combatVisuals.time=2;
 a.damagePlayer(8);
 assert.equal(a.combatVisuals.hullHitStart,undefined);
 a.damagePlayer(10);
 assert.equal(a.combatVisuals.hullHitStart,2);
 a.combatVisuals.time=2.05;
 a.damagePlayer(10);
 assert.equal(a.combatVisuals.hullHitStart,2);
});
