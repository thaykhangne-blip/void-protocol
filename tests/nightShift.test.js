import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {specialists,patrolPool,moveSpecialist,claimHusk,phaseOut} from '../src/modes/patrols.js';
import {signals,nextSignal,signalOptions,decideSignal,signalEnding} from '../src/data/signals.js';
import {campaignConvergenceScene} from '../src/data/story.js';
import {worlds} from '../src/data/worlds.js';
import {enemyArmor,enemyDefense} from '../src/systems/armor.js';
import {advanceBoss} from '../src/modes/survival.js';
import {titans,advanceTitan} from '../src/modes/titans.js';

const clone=value=>JSON.parse(JSON.stringify(value));
const idle=()=>{};
const pilot={x:0,y:0,r:10};
const unit=role=>({id:role,role,type:role,color:'#fff',r:8,hp:100,maxHp:100,x:90,y:0,speed:88,damage:14,frozen:0,armor:enemyArmor({role})});

test('both modes stage specialist introductions without crowding out local patrols',()=>{
 for(const mode of ['room','wave']){
  const pool=worlds[0].enemies;
  assert.deepEqual(patrolPool(pool,[],1,mode),pool);
  for(const spec of specialists){
   assert.ok(!patrolPool(pool,[],spec[mode]-1,mode).includes(spec));
   assert.ok(patrolPool(pool,[],spec[mode],mode).includes(spec));
   assert.ok(!patrolPool(pool,[unit(spec.role)],20,mode).includes(spec));
   assert.ok(enemyArmor(spec)>0);
  }
 }
});

test('a Leech drains on the combat clock and a dash shakes it loose',()=>{
 const e={...unit('leech'),x:9};
 let energy=17;
 const step=(dash=0)=>moveSpecialist(e,.05,90,pilot,dash,[],(_,text,n=0)=>energy+=n);
 step();
 assert.ok(e.attached);
 for(let i=0;i<17;i++)step();
 assert.equal(energy,9);
 step(.2);
 assert.ok(e.stunned>1&&!e.attached);
 for(let i=0;i<12;i++)step();
 assert.equal(energy,9);
});

test('a frozen or stunned Leech releases the player while its movement is paused',()=>{
 for(const effect of ['frozen','stunned']){
  const e={...unit('leech'),attached:true,[effect]:.8};
  const env={core:{id:'ember'},survival:null,player:pilot,enemies:[e],roomType:'normal',
   hardModeActive:()=>false,tickVoidBurst:idle,resolveDefeatedEnemies:idle,enemyMoveFactor:()=>0};
  runInNewContext(runtimeFile('loop/enemies'),env);
  env.updateEnemyFleet(.02);
  assert.ok(!e.attached&&e.sated>0);
 }
});

test('an untouched Mimic waits in pickup range, then reveals on proximity, damage or timeout',()=>{
 for(const changes of [{x:54},{hp:99},{baitTime:.005}]){
  const e={...unit('mimic'),inactive:true,baitTime:6};
  moveSpecialist(e,.01,60,pilot,0,[],idle);
  assert.equal(e.x,90);
  assert.equal(e.inactive,true);
  Object.assign(e,changes);
  moveSpecialist(e,.01,60,pilot,0,[],idle);
  assert.equal(e.inactive,false);
  assert.ok(e.pounce>0);
 }
});

test('Stalker breaks only one target lock per phase cooldown, even across a save',()=>{
 const e=unit('stalker');
 assert.ok(phaseOut(e)&&e.inactive);
 const restored=clone(e);
 for(let i=0;i<10;i++)moveSpecialist(restored,.1,40,pilot,0,[],idle);
 assert.equal(restored.inactive,false);
 assert.ok(restored.y!==0);
 assert.equal(phaseOut(restored),false);
 for(let i=0;i<34;i++)moveSpecialist(restored,.1,40,pilot,0,[],idle);
 assert.ok(phaseOut(restored));
});

test('Collector consumes only one XP drop, flees, then returns the full value on death',()=>{
 const e=unit('collector'),drops=[{...e,medkit:true,value:20,life:1},{...e,value:47,life:1}];
 moveSpecialist(e,.1,40,pilot,0,drops,idle);
 moveSpecialist(e,.1,40,pilot,0,drops,idle);
 assert.ok(e.x>90&&e.stolen===47);
 assert.equal(drops[0].value,20);
 assert.equal(drops[1].value,0);
 const env={drill:null,enemies:[],xpDrops:[],core:{id:'corvus'},burst:idle};
 runInNewContext(runtimeFile('combat/kills'),env);
 env.killEnemy({...clone(e),reanimated:true});
 assert.deepEqual(env.xpDrops.map(o=>o.value),[47]);
});

test('Parasite consumes a single non-elite wreck, preserves its hunt mark and cannot loop',()=>{
 const a={...unit('parasite'),huntMark:true,signalMark:'fridge'};
 const b=unit('parasite');
 const victim={...unit('shooter'),x:120,hp:0,stolen:100,dead:true};
 for(const extra of [{isMiniBoss:true},{guardianMinion:true},{isElite:true},{reanimated:true},{x:800}]){
  claimHusk({...victim,...extra},[a,b]);
  assert.ok(!a.husk&&!b.husk);
 }
 claimHusk(victim,[a,b]);
 assert.ok(a.husk&&!b.husk);
 const saved=clone(a);
 for(let i=0;i<13;i++)moveSpecialist(saved,.1,40,pilot,0,[],idle);
 assert.equal(saved.role,'shooter');
 assert.ok(saved.reanimated&&saved.huntMark&&saved.signalMark==='fridge');
 assert.equal(saved.hp,55);
 assert.ok(!saved.stolen&&!saved.dead);
 claimHusk(saved,[b]);
 assert.ok(!b.husk);
});

test('two Wardens refresh a single DEF aura without shielding bosses or hidden bait',()=>{
 const w=()=>({...unit('warden'),shieldPulse:0,speed:0});
 const target={...unit('tank'),speed:0},boss={...unit('miniboss'),isMiniBoss:true,frozen:4};
 const bait={...unit('mimic'),frozen:4,inactive:true};
 const env={core:{id:'ember'},survival:null,player:pilot,enemies:[w(),w(),target,boss,bait],enemyShots:[],
  roomType:'horde',roomObjective:{kills:0,target:9},hardModeActive:()=>false,tickVoidBurst:idle,
  resolveDefeatedEnemies:idle,burst:idle,enemyMoveFactor:()=>1,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)};
 runInNewContext(runtimeFile('loop/enemies'),env);
 env.updateEnemyFleet(.02);
 assert.equal(target.shieldHp,18);
 assert.equal(enemyDefense(target),20);
 assert.ok(!boss.wardTime&&!bait.wardTime);
 assert.equal(enemyDefense({...target,armor:27}),30);
 env.enemies=[target];
 env.updateEnemyFleet(3.1);
 assert.equal(enemyDefense(target),12);
});

test('the two calls are distinct and every contract resolves before the final boss',()=>{
 for(const first of [2,6,7])for(const second of [11,12,16]){
  const player={signalPlan:{slots:[first,second],seen:[]}};
  const calls=[];
  for(let n=1;n<=19;n++){
   const call=nextSignal(player,n,pool=>pool[0]);
   if(!call)continue;
   calls.push(call.id);
   assert.ok(n===first||n===second);
   assert.equal(n%5===0,false);
   for(const entry of signals)for(const index of [0,1,2]){
    const p=clone(player),current={id:entry.id};
    const result=decideSignal(p,current,index,n,()=>1);
    assert.ok(result.line.text);
    assert.equal(decideSignal(p,clone(current),index,n),undefined);
    if(p.signalJob)assert.ok(p.signalJob.step<20&&p.signalJob.step%5!==0);
   }
  }
  assert.equal(new Set(calls).size,2);
 }
});

test('Thirteen can call back once, and the logged answer changes the ending without editing the original',()=>{
 const first=a=>a[0],player={};
 const call=nextSignal(player,2,first);
 decideSignal(player,call,2,2,()=>0);
 const saved=clone(player);
 const again=nextSignal(saved,4,first);
 assert.ok(again.returning);
 assert.equal(signalOptions(signals[0],true)[2].repeat,undefined);
 decideSignal(saved,again,0,4);
 assert.equal(saved.signalJob.step,6);
 assert.equal(nextSignal(saved,4,first),null);
 const original=clone(campaignConvergenceScene);
 const endings=[0,1,2].map(i=>signalEnding(campaignConvergenceScene,i).lines.at(-3).text);
 assert.equal(new Set(endings).size,3);
 assert.deepEqual(campaignConvergenceScene,original);
 assert.equal(signalEnding(original,null),original);
});

test('a hunt awards one compatible rare perk or one fallback, even after the last kill repeats',()=>{
 for(const eligible of [true,false]){
  const env={roomObjective:{signal:{hunt:true,left:2,id:'parcel'}},build:[],shards:0,
   levelPerks:()=>[{title:'ordinary'},{title:'rare',rarity:'rare'}],perkAvailable:()=>eligible,
   randomPerks:items=>items,grantPerk:(build,p)=>build.push(p.title),addShards:n=>env.shards+=n,
   sfx:idle,patrolReaction:idle};
  runInNewContext(runtimeFile('campaign/signals'),env);
  const e={signalMark:'parcel'};
  env.trackSignalKill(e);
  assert.equal(env.roomObjective.signal.reward,undefined);
  env.roomObjective=clone(env.roomObjective);
  env.trackSignalKill(e);env.trackSignalKill(e);
  assert.deepEqual(env.build,eligible?['rare']:[]);
  assert.equal(env.shards,eligible?0:100);
 }
});

test('a marked hunt target outranks the well only while visible and in range',()=>{
 const mark={...unit('leech'),huntMark:true};
 const hole={x:100,y:0,hp:11};
 const env={blackHole:hole,enemies:[mark],dist:(a,b)=>Math.abs(b.x-a.x)};
 runInNewContext(runtimeFile('combat/targeting'),env);
 assert.equal(env.getPriorityTarget(pilot,110),mark);
 mark.inactive=true;
 assert.equal(env.getPriorityTarget(pilot,110),hole);
 mark.inactive=false;mark.x=112;
 assert.equal(env.getPriorityTarget(pilot,110),hole);
});

test('low hull alternating follow-ups leave the full warning window intact for every titan',()=>{
 for(const spec of titans){
  const e={...unit('miniboss'),...spec,hp:40,cd:0},shots=[];
  const recovery=[];
  for(let i=0;i<2;i++){
   advanceTitan(e,e.cd+.01,200,40,null,shots,10);
   const n=shots.length;
   const warning=e.salvo.warning;
   advanceTitan(e,warning-.01,-80,0,null,shots,10);
   assert.equal(shots.length,n);
   while(e.salvo)advanceTitan(e,.05,30,0,null,shots,10);
   recovery.push(e.cd);
  }
  assert.ok(recovery[0]<recovery[1]);
 }
});

test('captain and sector volleys keep locked shot angles after a checkpoint',()=>{
 const env={player:pilot,enemyShots:[],advanceBoss,level:1,room:20,roomTime:5,sfx:idle,CORE_TARGET_RANGE:440,aetherRendAttackMultiplier:()=>1};
 runInNewContext(runtimeFile('loop/singularity'),env);
 for(const well of [true,false]){
  const e={...unit('miniboss'),fire:0,cd:0,pattern:'fan'};
  const fire=(boss,dt)=>well?env.stepSectorVolley(boss,dt):advanceBoss(boss,dt,{tempo:1,shots:5,speed:1},dt,env.enemyShots,20);
  env.enemyShots=[];
  fire(e,.02);
  const saved=clone(e);
  const angles=saved.salvo.angles;
  assert.equal(env.enemyShots.length,0);
  fire(saved,.8);
  assert.equal(env.enemyShots.length,angles.length);
  for(const [i,b] of env.enemyShots.entries())assert.ok(Math.abs(Math.sin(angles[i])*b.vx-Math.cos(angles[i])*b.vy)<1e-7);
 }
});
