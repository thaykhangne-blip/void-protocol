import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {executeAutoAttack} from '../src/abilities/autoAttacks/execute.js';
import {pointSegmentDistance} from '../src/utils/geometry.js';
import {emberRadius} from '../src/systems/abilitySprites.js';
import {createRicochetSystem} from '../src/systems/ricochet.js';
import {tickPerkTimers,secondWindHeal} from '../src/systems/perkRules.js';

const source=name=>readFileSync(new URL('../src/systems/'+name+'.js',import.meta.url),'utf8');
function between(s,from,to){
 const i=s.indexOf(from),j=s.indexOf(to,i+1);
 assert.ok(i>=0&&j>i,from);
 return s.slice(i,j);
}
const combat=source('combat'),loop=source('gameLoop'),progression=source('progression');
// Run the actual damage, projectile, dash and skill paths without canvas or audio.
const engine=[
 source('coreRelics'),
 between(combat,'let combatStatsDirty','const SAVE_KEY'),
 combat.slice(combat.indexOf('function getPriorityTarget')),
 between(progression,'function addEnergy','function showCoreEvolution'),
 between(progression,'function cooldownFactor','function newPlayer'),
 between(loop,'function resolveDefeatedEnemies','function update(dt)'),
 'function drones(dt){'+between(loop,'// Nature Core: persistent','if(player?.voidWeaponPassive===')+'}',
 'function projectiles(dt){const bh=blackHole||{inactive:true,hp:0};'+between(loop,'if(bullets.length){','const volley=survival?')+'}'
].join('\n');

const enemy=(x=140,y=100)=>({hp:1000,maxHp:1000,x,y,r:8,type:'drone',damage:5});
function arena(id,upgrades={}){
 const noop=()=>{},one=()=>1;
 const a={core:{id},player:{x:100,y:100,r:8,damage:20,hp:100,maxHp:100,armor:0,skillCooldown:0,critChance:0,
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
 runInNewContext(engine,a);
 a.burst=noop;a.floatDamage=noop;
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
 a.drones(.01);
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
 assert.equal(t.hp,973);
 near.hp=0;
 a.applyLumineBuildup(t,4);
 assert.equal(t.hp,973-27-2.4-14);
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
 assert.equal(t.hp,993);
 a.tickBladeBleed(t,.25);
 assert.equal(t.hp,986);
 assert.equal(t.bleedDuration,2.375);
});

test('Survival DEF reduces actual damage once before shields and leaves campaign damage alone',()=>{
 const a=arena('ember'),t=a.enemies[0];
 t.armor=15;
 assert.equal(a.applyDamage(t,100,'#fff',false),100);
 a.survival={wave:7};
 t.shieldHp=20;
 assert.equal(a.applyDamage(t,100,'#fff',false),85);
 assert.equal(t.shieldHp,0);
 assert.equal(t.hp,835);
 assert.equal(a.applyDamage(t,100,'#fff',false,'COMPANION ECHO · SONIC PULSE'),85);
 assert.equal(t.hp,750);
 t.armor=100;
 assert.equal(a.applyDamage(t,100,'#fff',false),70);
});

test('burn ticks and their floating damage use the same Survival mitigation as direct hits',()=>{
 const a=arena('ember');
 const burn=between(loop,'if(e.burn>0){e.burn-=dt;', 'if(e.vineBound>0)');
 let shown;
 a.floatDamage=(_x,_y,value)=>shown=value;
 a.survival={wave:7};
 a.e=Object.assign(a.enemies[0],{burn:1,burnStacks:2,burnDps:20,armor:15});
 a.dt=.25;
 runInNewContext(burn,a);
 assert.equal(a.e.hp,991.5);
 assert.equal(shown,8.5);
});
