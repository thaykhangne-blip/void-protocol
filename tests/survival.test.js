import {enemyArmor,restoreCoreArmor} from '../src/systems/armor.js';
import {evolutionTier} from '../src/render/evolutionArt.js';
import {runtimeSource} from './runtimeSource.js';
import {patrolPool} from '../src/modes/patrols.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {syncCoreRelics} from '../src/data/perks.js';
import {activePrismSummons} from '../src/abilities/ultimateScaling.js';
import * as rules from '../src/modes/survival.js';
import {worlds} from '../src/data/worlds.js';
import {fleetSlots,hostileLimit} from '../src/systems/sector.js';
import {drawSurvivalEvent,drawBossWarning} from '../src/render/world/survivalArt.js';

test('wave pressure rises past campaign length while density and speed stay bounded',()=>{
 assert.equal(rules.waveAt(29.99),1);
 assert.equal(rules.waveAt(30),2);
 assert.equal(rules.waveAt(3600),121);
 assert.equal(rules.clockText(3601),'60:01');
 const start=rules.pressure(0),middle=rules.pressure(150),late=rules.pressure(600);
 assert.ok(start.interval>middle.interval&&middle.interval>late.interval);
 assert.ok(start.cap<middle.cap&&middle.cap<=late.cap);
 assert.equal(late.cap,hostileLimit);
 assert.ok(rules.pressure(3600).damage>late.damage);
 assert.equal(rules.pressure(3600).speed,late.speed);
});

test('hull and damage accelerate even after pack size and projectile tempo plateau',()=>{
 for(let t=0;t<1200;t+=rules.waveSeconds){
  const p=rules.pressure(t),next=rules.pressure(t+rules.waveSeconds);
  assert.ok(next.hp>p.hp&&next.damage>p.damage);
  assert.ok(next.batch>=p.batch&&next.batch<=6);
  assert.ok(next.interval<=p.interval&&next.interval>=.65);
  assert.ok(next.cap>=p.cap&&next.cap<=hostileLimit);
  assert.ok(next.eliteChance>=p.eliteChance&&next.eliteChance<=.46);
  assert.ok(next.interceptChance>=p.interceptChance&&next.interceptChance<=.8);
  assert.ok(next.wardenHull>=p.wardenHull&&next.wardenHull<=30);
 }
 for(const key of ['hp','damage']){
  assert.ok(rules.pressure(240)[key]-rules.pressure(180)[key]>
            rules.pressure(120)[key]-rules.pressure(60)[key]);
 }
 const volley=rules.survivalVolley;
 assert.deepEqual(volley(1),{speed:1,tempo:1,shots:5});
 assert.deepEqual([3,6,9,12].map(w=>volley(w).shots),[5,7,9,9]);
 assert.ok(volley(6).speed>1&&volley(6).tempo>1);
 assert.deepEqual(volley(15),volley(120));
});

test('kill chains expire on game time and frenzy doubles kill points only',()=>{
 const r=rules.newSurvival();
 rules.creditKill(r,1,{});
 rules.creditKill(r,3,{});
 assert.equal(r.combo,2);
 assert.equal(rules.survivalScore(r,3.7),30+25+28);
 r.event={kind:'rush'};
 rules.creditKill(r,7,{isMiniBoss:true});
 assert.equal(r.combo,1);
 assert.equal(r.bosses,1);
 assert.equal(r.bestCombo,2);
 assert.equal(rules.survivalScore(r,7),70+53+1000);
 for(let i=0;i<20;i++)rules.creditKill(r,7,{});
 const before=r.killScore;
 rules.creditKill(r,7,{});
 assert.equal(r.killScore-before,100);
});

test('a guaranteed market leads into a shuffled rotation with no adjacent stores',()=>{
 const run=rules.newSurvival();
 assert.equal(rules.nextEncounter(run),'shop');
 for(let i=0;i<4;i++){
  const events=Array.from({length:10},()=>rules.nextEncounter(run,()=>i/4));
  assert.deepEqual(events.slice().sort(),['bounty','cache','circuit','relay','ring','rush','shop','shop','shop','storm']);
  assert.ok(['circuit','bounty','storm','ring'].includes(events[0]));
  assert.deepEqual(events.flatMap((e,i)=>e==='shop'?[i]:[]),[2,5,9]);
 }
});

test('market and rescue windows expire while active, including inside a beacon',()=>{
 const event={kind:'shop',x:33,y:40,r:10,left:rules.shopSeconds};
 assert.equal(rules.canTrade(event,{x:33,y:50},false),true);
 assert.equal(rules.canTrade(event,{x:33,y:51},false),false);
 assert.equal(rules.canTrade(event,event,true),false);
 assert.equal(rules.updateEvent(event,18,true),'expired');
 assert.equal(rules.canTrade(event,event,false),false);
 const beacon={kind:'relay',held:0,left:15};
 assert.equal(rules.updateEvent(beacon,3,true),'active');
 rules.updateEvent(beacon,2,false);
 assert.equal(beacon.held,2);
 assert.equal(rules.updateEvent(beacon,2,true),'secured');
 assert.equal(rules.updateEvent({kind:'cache',left:1},.1,true),'secured');
});

test('score and longest time are independent and only five results are retained',()=>{
 let data=rules.readSurvival('invalid');
 for(let i=1;i<=8;i++)data=rules.recordSurvival({...data,checkpoint:{}},{score:i*100,time:100-i});
 assert.equal(data.longest,99);
 assert.equal(data.bestScore,800);
 assert.equal(data.checkpoint,null);
 assert.deepEqual(data.recent.map(x=>x.score),[800,700,600,500,400]);
 assert.deepEqual(rules.readSurvival(JSON.stringify(data)),data);
 assert.throws(()=>rules.unpackArena('{"player":{"hp":1}}'));
});

// Run the same fragment that the build injects, with a small in-memory arena.
const progression=runtimeSource('progression');
const fragment=progression.slice(progression.indexOf('function restoreAscension'),progression.indexOf('function showCoreEvolution'))+runtimeSource('survivalRun');
function arena(){
 const noop=()=>{},store=new Map([['void_orb_save_v1','original campaign']]);
 const env={patrolPool,...rules,evolutionTier,enemyArmor,restoreCoreArmor,developerMode:false,saveData:{coreCurrency:8,campaignCheckpoint:{room:4}},persist:()=>true,
  syncCoreRelics,activePrismSummons,store,worlds,fleetSlots,Set,
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  window:{addEventListener:noop},performance:{now:()=>1200},movement:{clear:noop},$:()=>({}),
  reflowRoom:noop,hideModal:noop,updateUI:noop,showSurvivalResult:noop,burst:noop,sfx:noop,
  cores:[{id:'ember'}],core:{id:'ember'},nativeElementForCore:()=>({}),newPlayer:()=>({}),
  W:900,H:520,camera:{x:40,y:25},state:'playing',endUltimateCinematic:noop,start:noop,
  player:{hp:80,maxHp:100,x:300,y:220},build:[],level:3,xp:4,xpNext:84,levelUpsPending:0,
  shards:45,energy:14,kills:2,ultLevel:0,roomTime:22,spawnTimer:0,shootCd:0,dash:0,dashCooldown:0,
  remielleFeathersSpawnedThisRoom:0,hazardSpawnTimer:4,hazardHitCooldown:0,blackHole:{inactive:true},
  companionCombatState:{},roomCombatStats:{},ultimateCinematic:null,
  rand:(a,b)=>(a+b)/2,pick:list=>list[0],dist:(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),
  addShards:noop,addEnergy:noop,restoreHull:noop,perkAvailable:()=>true,
  randomPerks:list=>list,levelPerks:()=>[{title:'TEST',action:()=>env.player.hp++}]
 };
 for(const key of ['enemies','enemyShots','bullets','lasers','xpDrops','elementalSummons','skillMissiles',
  'skillFx','ultFx','featherTraps','environmentHazards','coreEvolutionQueue'])env[key]=[];
 runInNewContext(fragment+'\nsurvival=newSurvival();this.runState=()=>survival;',env);
 return env;
}

test('a Survival checkpoint identifies the form to preload without unpacking the arena',()=>{
 const a=arena();
 a.player.evoTier=3;
 assert.equal(a.saveSurvival(),true);
 const checkpoint=rules.readSurvival(a.store.get(rules.survivalKey)).checkpoint;
 assert.equal(checkpoint.tier,3);
 assert.equal(checkpoint.coreId,'ember');
});

test('intercepting packs approach from ahead without shortening the warp distance',()=>{
 const a=arena();
 a.Math=Object.create(Math);
 a.Math.random=()=>.1;
 Object.assign(a.movement,{x:1,y:0});
 a.roomTime=240;
 a.runState().wave=rules.waveAt(a.roomTime);
 const threat=rules.pressure(a.roomTime);
 a.spawnSurvivalPack(1,threat);
 const enemy=a.enemies[0];
 assert.equal(enemy.isElite,true);
 assert.equal(enemy.x,a.player.x+385);
 assert.equal(enemy.y,a.player.y);
 a.spawnSurvivalPack(1,threat,true);
 const boss=a.enemies[1];
 assert.equal(boss.isElite,false);
 assert.equal(boss.maxHp,Math.round(threat.hp*threat.wardenHull*1.28));
 assert.notEqual(boss.y,a.player.y);
});

test('late spawns scale only once across wave boundaries and checkpoint reloads',()=>{
 const a=arena();
 a.runState().nextEvent=999;
 a.roomTime=29.9;
 a.tickSurvival(.1);
 const initial=rules.pressure(a.roomTime);
 const {speed,damage}=a.enemies[0];
 for(const t of [30,60,90]){
  a.roomTime=t;
  a.tickSurvival(.1);
  const enemy=a.enemies[0],now=rules.pressure(t);
  assert.equal(enemy.scaledAt,t);
  assert.ok(Math.abs(enemy.speed-speed*now.speed/initial.speed)<1e-8);
  assert.ok(Math.abs(enemy.damage-damage*now.damage/initial.damage)<1e-8);
  if(t===60)delete enemy.scaledAt; // Simulate an older Survival checkpoint.
  assert.equal(a.saveSurvival(),true);
  a.startSurvival(true);
 }
});

test('live trades check range, price and sold state, including after a checkpoint reload',()=>{
 const a=arena();
 a.tickSurvival(.1);
 const market=a.runState().event;
 assert.equal(a.objectiveNodes[0],market);
 a.buySurvivalItem(0);
 assert.equal(a.shards,45);
 Object.assign(a.player,{x:market.x,y:market.y});
 a.shards=24;
 a.buySurvivalItem(0);
 assert.equal(a.player.hp,80);
 a.shards=45;
 a.buySurvivalItem(0);
 assert.equal(a.shards,20);
 assert.equal(a.player.hp,81);
 a.startSurvival(true);
 assert.equal(a.runState().event.left,market.left);
 assert.equal(a.objectiveNodes[0],a.runState().event);
 a.buySurvivalItem(0);
 assert.equal(a.shards,20);
 assert.equal(a.build.length,1);
 a.tickSurvival(18);
 assert.equal(a.runState().event,null);
 assert.equal(a.objectiveNodes.length,0);
 a.finishSurvival();a.finishSurvival();
 const result=rules.readSurvival(a.store.get(rules.survivalKey));
 assert.equal(result.recent.length,1);
 assert.equal(result.checkpoint,null);
 assert.equal(a.store.get('void_orb_save_v1'),'original campaign');
});

test('checkpoints relink live targets and keep Nature and Black Sun state',()=>{
 const a=arena(),target={x:101,y:40,hp:50};
 a.enemies.push(target);
 a.player.natureDrones=[{life:Infinity}];
 a.skillFx.push({capturedEnemies:new Set([target])});
 a.bullets.push({homingTarget:target,hitEnemies:[target]});
 assert.equal(a.saveSurvival(),true);
 a.startSurvival(true);
 assert.equal(a.bullets[0].homingTarget,a.enemies[0]);
 assert.equal(a.bullets[0].hitEnemies[0],a.enemies[0]);
 assert.equal(a.skillFx[0].capturedEnemies.has(a.enemies[0]),true);
 assert.equal(a.natureDrones[0].life,Infinity);
});

test('enemies left over from Frenzy cannot delay the next Warden',()=>{
 const a=arena();
 a.roomTime=60;
 while(a.enemies.length<rules.pressure(60).cap+2)a.enemies.push({speed:65,damage:8});
 a.tickSurvival(.1);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,1);
 assert.ok(a.enemies.length<=hostileLimit);
});

test('a saturated late fleet reserves room for a second boss, never a third',()=>{
 const a=arena();
 a.runState().nextEvent=999;
 a.roomTime=420;
 for(let i=0;i<10;i++)a.tickSurvival(1);
 assert.equal(a.enemies.length,hostileLimit-1);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,1);
 a.roomTime=450;
 a.tickSurvival(.01);
 assert.equal(a.enemies.length,hostileLimit);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,2);
 a.roomTime=610;
 for(let i=0;i<100;i++)a.tickSurvival(1);
 assert.equal(a.enemies.length,hostileLimit);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,2);
 a.enemies.splice(a.enemies.findIndex(e=>e.isMiniBoss),1);
 a.tickSurvival(.01);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,2);
 assert.equal(a.runState().nextBoss,640);
});

test('all encounter markers draw finite coordinates with and without motion',()=>{
 const operations=[];
 const ctx=new Proxy({globalAlpha:1},{get(obj,key){
  return obj[key]??((...args)=>operations.push([key,...args]));
 }});
 for(const kind of ['cache','relay','shop','circuit','ring','storm'])for(const reduced of [false,true]){
  operations.length=0;
  drawSurvivalEvent(ctx,{...rules.encounterRules(kind,7),x:220,y:200,r:90,left:7,duration:15,held:2,strikes:[{x:40,y:70,r:50,left:.5}]},{x:30,y:50},440,360,{time:5,reduced});
  assert.ok(operations.some(([op])=>op==='arc'));
  drawBossWarning(ctx,{hp:60,maxHp:120,x:4,y:60,r:34,salvo:{angles:[0,1,2],left:.41}},{time:6,reduced});
  assert.ok(operations.some(([op])=>op==='lineTo'));
  assert.ok(operations.flat().every(x=>typeof x!=='number'||Number.isFinite(x)));
  assert.equal(operations.filter(([op])=>op==='save').length,operations.filter(([op])=>op==='restore').length);
 }
});

test('Survival has its own increasing curve through the last evolution and beyond',()=>{
 let total=0;
 for(let level=1;level<=100;level++){
  const cost=rules.survivalXPRequired(level);
  assert.ok(Number.isInteger(cost));
  assert.ok(cost>(level===1?30:30+level*18+Math.max(0,level-4)*5));
  assert.ok(rules.survivalXPRequired(level+1)>cost);
  if(level>=20)assert.equal(rules.survivalXPRequired(level+1)-cost,60);
  total+=cost;
  if(level===1)assert.equal(total,44);
  if(level===9)assert.equal(total,1540);
  if(level===19)assert.equal(total,7300);
 }
});

test('resuming an old Survival slot preserves XP progress and migrates only once',()=>{
 const a=arena();
 a.xp=42;
 assert.ok(a.saveSurvival());
 for(let i=0;i<2;i++){
  a.startSurvival(true);
  assert.equal(a.level,3);
  assert.equal(a.xp,52);
  assert.equal(a.xpNext,104);
  assert.equal(a.levelUpsPending,0);
  assert.ok(a.saveSurvival());
 }
 assert.equal(a.store.get('void_orb_save_v1'),'original campaign');
});

test('boss clock is independent of wave and pack timers, alternates titans and regular bosses, then accelerates',()=>{
 const a=arena(),run=a.runState(),arrivals=[];
 run.nextEvent=900;
 for(const time of [45,105,165,210,255,300,330,360,390,420,450,480,510]){
  a.roomTime=time-.01;
  a.tickSurvival(.01);
  assert.ok(!a.enemies.some(e=>e.isMiniBoss));
  a.roomTime=time;
  a.spawnTimer=10;
  a.tickSurvival(.01);
  const boss=a.enemies.find(e=>e.isBoss);
  assert.ok(boss&&boss.isMiniBoss&&boss.r>24);
  arrivals.push(boss.pattern);
  assert.equal(run.nextBoss,time+rules.bossInterval(time));
  a.enemies=[];
 }
 assert.deepEqual(arrivals.filter((_,i)=>i%2===0),['serpent','seraph','wyrm','monarch','crab','oracle','serpent']);
 const regular=arrivals.filter((_,i)=>i%2===1);
 assert.deepEqual(regular.slice(0,3).sort(),['fan','fork','nova']);
 assert.notEqual(regular[3],regular[2]);
});

test('a boss locks its warning lanes for 720 ms and gains shots below half hull',()=>{
 for(const pattern of ['fan','fork','nova']){
  let normal=0;
  for(const hp of [100,45]){
   const e={pattern,x:20,y:50,hp,maxHp:100,damage:15,r:34,cd:0},shots=[];
   const v=rules.survivalVolley(15);
   rules.advanceBoss(e,.1,v,.5,shots);
   const angles=e.salvo.angles;
   rules.advanceBoss(e,.71,v,1,shots);
   assert.equal(shots.length,0);
   rules.advanceBoss(e,.011,v,2,shots);
   assert.equal(shots.length,angles.length);
   assert.equal(e.salvo,null);
   for(const [i,shot] of shots.entries()){
    assert.ok(Math.abs(Math.cos(angles[i])*shot.vy-Math.sin(angles[i])*shot.vx)<1e-6);
   }
   if(hp===100)normal=shots.length;
   else assert.ok(shots.length>normal);
  }
 }
});

test('all timed encounters get tougher with time, with bounded travel and warning windows',()=>{
 const early=k=>rules.encounterRules(k,1),late=k=>rules.encounterRules(k,13);
 for(const k of Object.keys(rules.eventNames)){
  assert.deepEqual(late(k),rules.encounterRules(k,90));
  assert.ok(late(k).duration>=8);
 }
 for(const k of ['shop','relay','cache','circuit','bounty'])assert.ok(late(k).duration<early(k).duration);
 for(const k of ['relay','circuit','bounty'])assert.ok(late(k).goal>early(k).goal);
 for(const k of ['storm','ring'])assert.ok(late(k).duration>early(k).duration);
 assert.ok(late('rush').haste>early('rush').haste);
 const relay=late('relay');
 assert.equal(rules.updateEvent(relay,4,true),'active');
 assert.equal(rules.updateEvent(relay,2,true),'secured');
});

test('a signal route moves after every capture and a checkpoint retains progress',()=>{
 const a=arena();
 a.runState().deck=['circuit'];
 a.tickSurvival(.01);
 for(let i=0;i<3;i++){
  const event=a.runState().event;
  assert.equal(event.count,i);
  assert.equal(a.objectiveNodes[0],event);
  assert.ok(a.dist(event,a.player)>event.r);
  Object.assign(a.player,{x:event.x,y:event.y});
  a.tickSurvival(.01);
  assert.ok(a.saveSurvival());
  a.startSurvival(true);
 }
 assert.equal(a.runState().event,null);
 assert.equal(a.objectiveNodes.length,0);
 assert.equal(a.runState().eventScore,400);
 assert.equal(a.runState().events,1);
 a.tickSurvival(.1);
 assert.equal(a.runState().eventScore,400);
});

test('only kills within a bounty count, an expired bounty awards nothing',()=>{
 const a=arena(),run=a.runState();
 run.deck=['bounty','bounty'];
 rules.creditKill(run,21,{});
 a.tickSurvival(.01);
 assert.equal(run.event.count,0);
 a.tickSurvival(18);
 assert.equal(run.eventScore,0);
 a.openEncounter();
 for(let i=0;i<8;i++)rules.creditKill(run,22+i,{});
 a.tickSurvival(.01);
 assert.equal(run.eventScore,500);
 assert.equal(run.event,null);
});

test('starfall warns for a second, follows the sector and never stacks impact damage',()=>{
 const event=rules.encounterRules('storm',13);
 const player={x:200,y:100},dir={x:1,y:0};
 let hits=0;
 const advance=dt=>rules.advanceHazard(event,player,dir,dt,()=>hits++);
 advance(1.5);
 assert.equal(event.strikes.length,3);
 player.x+=52;
 advance(.99);
 assert.equal(hits,0);
 assert.equal(event.strikes[0].x,200);
 advance(.02);
 assert.equal(hits,1);
 advance(.3);
 assert.equal(event.strikes.length,3);
 player.y-=180;
 advance(1);
 assert.equal(hits,1);
});

test('containment contracts and only damages pilots outside at pulse time',()=>{
 const event={...rules.encounterRules('ring',13),x:0,y:0};
 const pilot={x:242,y:0};
 let hits=0;
 const step=dt=>{
  const outcome=rules.updateEvent(event,dt,false);
  if(outcome==='active')rules.advanceHazard(event,pilot,{},dt,()=>hits++);
  return outcome;
 };
 step(2.99);
 assert.ok(event.r<210);
 assert.equal(hits,0);
 step(.02);
 assert.equal(hits,1);
 pilot.x=60;
 for(let i=0;i<12;i++)step(1);
 assert.ok(event.r<90);
 assert.equal(hits,1);
 assert.equal(step(1),'secured');
});

test('migrating a previous checkpoint preserves the current market and pending boss',()=>{
 const a=arena();
 a.tickSurvival(.1);
 const run=a.runState();
 delete run.nextBoss;
 delete run.bossDeck;
 run.bossPending=true;
 assert.ok(a.saveSurvival());
 a.startSurvival(true);
 a.tickSurvival(.01);
 assert.equal(a.runState().event.kind,'shop');
 assert.equal(a.enemies.filter(e=>e.isBoss).length,1);
 assert.ok(a.saveSurvival());
 a.startSurvival(true);
 a.tickSurvival(.01);
 assert.equal(a.enemies.filter(e=>e.isBoss).length,1);
 assert.equal(a.runState().nextBoss,a.roomTime+60);
});

test('a delayed titan arrival skips a matching live pattern, including at rotation wrap',()=>{
 const lineup=['serpent','seraph','wyrm','monarch','crab','oracle'];
 for(const [i,pattern] of lineup.entries()){
  const run={arrivals:2*i};
  const boss=rules.nextBoss(run,[{pattern,hp:1}]);
  assert.equal(boss.pattern,lineup[(i+1)%lineup.length]);
  assert.equal(run.arrivals,2*i+1);
 }
});

test('Survival adds enemy ATK, HP and DEF from wave two without increasing hazard damage',()=>{
 const start=rules.pressure(29.9),minutes=29.9/60;
 assert.equal(start.hp,7+minutes*3.15+minutes**2*.85);
 assert.equal(start.damage,start.baseDamage);
 assert.equal(start.armor,0);
 const p=rules.pressure(180);
 const oldHP=7+3*3.15+9*.85+4*1.65+8*.55;
 const oldAttack=9+3*2.25+9*.23+4*.64;
 assert.equal(p.hp,oldHP*1.25);
 assert.equal(p.baseDamage,oldAttack);
 assert.equal(p.damage,oldAttack*1.15);
 assert.equal(p.armor,15);
 for(let t=30;t<=3600;t+=30){
  const next=rules.pressure(t);
  assert.ok(next.armor>rules.pressure(t-30).armor&&next.armor<30);
 }
});

test('wave growth preserves missing HP and Rend when resuming a pre-DEF enemy',()=>{
 const a=arena();
 a.runState().nextEvent=999;
 a.runState().nextBoss=999;
 a.roomTime=180;
 a.runState().wave=rules.waveAt(a.roomTime);
 const initial=rules.pressure(180);
 a.spawnSurvivalPack(1,initial);
 const e=a.enemies[0];
 assert.equal(e.armor,enemyArmor(e,15));
 assert.ok(e.armor>15);
 e.hp=e.maxHp*.4;
 e.aetherBaseDamage=e.damage;
 e.damage*=.75;
 const {hp,maxHp,damage,aetherBaseDamage}=e;
 // Emulate the same enemy from a build with the earlier damage curve.
 delete e.armor;
 e.damage/=1.15;
 e.aetherBaseDamage/=1.15;
 for(const t of [180,180,210,240]){
  assert.equal(a.saveSurvival(),true);
  a.startSurvival(true);
  a.roomTime=t;
  a.tickSurvival(.1);
  const live=a.enemies[0],p=rules.pressure(t);
  assert.equal(live.hp,hp);
  assert.equal(live.maxHp,maxHp);
  assert.equal(live.armor,enemyArmor(live,p.armor));
  assert.ok(Math.abs(live.damage-damage*p.damage/initial.damage)<1e-8);
  assert.ok(Math.abs(live.aetherBaseDamage-aetherBaseDamage*p.damage/initial.damage)<1e-8);
 }
});

test('Meteor Hunt needs kills under active strikes and awards the final kill at expiry',()=>{
 const early=rules.encounterRules('gauntlet',7),late=rules.encounterRules('gauntlet',13);
 assert.ok(late.duration<early.duration&&late.goal>early.goal);
 const run=rules.newSurvival();
 run.event=late;
 rules.advanceHazard(late,{x:120,y:100},{x:1,y:0},1.6,()=>assert.fail());
 assert.equal(late.strikes.length,3);
 for(let i=0;i<late.goal;i++)rules.creditKill(run,i,{});
 assert.equal(rules.updateEvent(late,late.duration,false),'secured');
 assert.equal(rules.updateEvent(early,early.duration,false),'expired');
});

test('later event rotations include Meteor Hunt and still space markets two or three objectives apart',()=>{
 const run=rules.newSurvival();
 run.wave=7;
 assert.equal(rules.nextEncounter(run),'shop');
 const events=Array.from({length:11},()=>rules.nextEncounter(run));
 assert.deepEqual(events.filter(e=>e!=='shop').sort(),Object.keys(rules.eventNames).filter(e=>e!=='shop').sort());
 assert.deepEqual(events.flatMap((e,i)=>e==='shop'?[i]:[]),[3,6,10]);
});

test('waves advance in combat without interrupting the market, the next event or the boss clock',()=>{
 const a=arena();
 Object.assign(a,{roomTime:0,roomObjective:{},c:{getAttribute:()=>''},addShards:n=>a.shards+=n});
 runInNewContext(runtimeSource('routeRun'),a);
 a.startSurvival();
 const run=a.runState();
 const advance=dt=>{a.advanceRoomClock(dt);a.tickSurvival(dt);};
 advance(21);
 assert.equal(run.event,null);
 a.roomTime=21.99;
 advance(.01);
 const market=run.event;
 assert.equal(market.kind,'shop');
 const enemy=a.enemies[0];
 enemy.hp=1;
 a.enemyShots.push({x:22});
 advance(8.25);
 assert.equal(a.roomTime,30.25);
 assert.equal(a.state,'playing');
 assert.equal(a.player.routeFork,undefined);
 assert.equal(run.wave,2);
 assert.equal(a.shards,57);
 assert.equal(run.event,market);
 assert.equal(a.objectiveNodes[0],market);
 assert.equal(enemy.hp,1);
 assert.equal(a.enemyShots.length,1);
 advance(10);
 assert.equal(run.event,null);
 assert.ok(run.nextEvent>45&&run.nextEvent<52);
 advance(5);
 assert.equal(a.enemies.filter(e=>e.isBoss).length,1);
 assert.equal(a.shards,57);
 run.deck=['bounty','cache'];
 a.roomTime=run.nextEvent;
 advance(.01);
 assert.equal(run.event.kind,'bounty');
 a.roomTime=59.99;
 advance(.02);
 assert.equal(a.state,'playing');
 assert.equal(run.wave,3);
 assert.equal(run.event.kind,'bounty');
 assert.equal(a.shards,69);
 run.event.count=run.event.goal;
 advance(.01);
 assert.equal(run.eventScore,500);
 a.roomTime=run.nextEvent;
 advance(.01);
 assert.equal(run.event.kind,'cache');
 assert.equal(a.store.get('void_orb_save_v1'),'original campaign');
});

test('old portal and station checkpoints resume in place and grant only the outstanding wave reward',()=>{
 for(const atShop of [false,true]){
  const a=arena();
  a.addShards=n=>a.shards+=n;
  a.roomTime=30;
  Object.assign(a.runState(),{routed:true,routeClock:1200,deck:[],nextEvent:Infinity});
  a.player.route={mission:'rush',risk:true,bonus:30};
  a.player.routeFork={step:2,gates:[{service:'shop'}]};
  if(atShop){
   Object.assign(a.player.routeFork,{choice:0,bay:{stock:['boost']},purchased:['boost']});
   a.build.push('Boost');a.shards-=5;
  }
  const balance=a.shards;
  a.spawnSurvivalPack(1,rules.pressure(29));
  Object.assign(a.enemies[0],{hp:1,echoMarkUntil:2600});
  assert.ok(a.saveSurvival());
  a.performance.now=()=>8800;
  a.startSurvival(true);
  assert.equal(a.state,'playing');
  assert.equal(a.player.routeFork,undefined);
  assert.equal(a.player.route,undefined);
  assert.equal(a.runState().routed,undefined);
  assert.equal(a.runState().routeClock,undefined);
  assert.equal(a.runState().wave,2);
  assert.equal(a.player.x,300);
  assert.ok(a.player.inv>=1.25);
  assert.equal(a.build.includes('Boost'),atShop);
  assert.equal(a.enemies[0].hp,1);
  assert.equal(a.enemies[0].echoMarkUntil,10200);
  assert.equal(a.shards,balance+12);
  assert.ok(a.saveSurvival());
  a.startSurvival(true);
  a.roomTime=37;
  a.tickSurvival(.01);
  assert.equal(a.runState().event.kind,'shop');
  assert.equal(a.shards,balance+12);
  assert.equal(a.store.get('void_orb_save_v1'),'original campaign');
 }
});

test('a live portal-era objective retains progress and returns to the timed schedule',()=>{
 const a=arena(),run=a.runState();
 Object.assign(run,{routed:true,deck:[],nextEvent:Infinity,event:{...rules.encounterRules('bounty',2),count:4,left:5}});
 a.player.route={mission:'bounty',risk:true};
 assert.ok(a.saveSurvival());
 a.startSurvival(true);
 assert.equal(a.runState().event.count,4);
 a.tickSurvival(5);
 assert.equal(a.runState().event,null);
 assert.ok(Number.isFinite(a.runState().nextEvent));
 a.roomTime=a.runState().nextEvent;
 a.tickSurvival(.01);
 assert.equal(a.runState().event.kind,'shop');
});

test('field rerolls require proximity and preserve purchases, prices, time and stock on resume',()=>{
 const a=arena();
 a.levelPerks=()=>['FIRST','SECOND','THIRD','FOURTH'].map(title=>({title,action:()=>{}}));
 a.randomPerks=(list,count)=>list.slice(0,count);
 a.tickSurvival(.1);
 const event=a.runState().event;
 a.rerollSurvivalMarket();
 assert.equal(event.stock[0].title,'FIRST');
 Object.assign(a.player,{x:event.x,y:event.y});
 a.buySurvivalItem(0);
 a.rerollSurvivalMarket();
 assert.equal(event.stock[0].title,'FIRST');
 assert.ok(event.stock[0].sold);
 assert.equal(event.stock[1].title,'THIRD');
 assert.equal(event.stock[1].cost,35);
 assert.ok(event.stock[2].repair);
 assert.equal(a.shards,20);
 a.startSurvival(true);
 assert.equal(a.runState().event.left,event.left);
 assert.deepEqual(a.runState().event.stock,structuredClone(event.stock));
 assert.equal(a.shards,20);
});

test('Survival banks permanent fragments once across reload, death and a fresh run',()=>{
 const a=arena();
 const run=a.runState();
 assert.equal(rules.survivalFragments(run),0);
 assert.ok(a.saveSurvival());
 const old=a.store.get(rules.survivalKey);
 Object.assign(run,{wave:4,events:2,bosses:1});
 assert.ok(a.saveSurvival());
 assert.equal(a.saveData.coreCurrency,20);
 assert.ok(a.saveSurvival());
 a.startSurvival(true);
 assert.equal(a.saveData.coreCurrency,20);
 assert.equal(a.shards,45);
 assert.equal(a.saveData.campaignCheckpoint.room,4);
 // Replaying a stale arena cannot claim milestones a second time.
 runInNewContext('survivalData=readSurvival('+JSON.stringify(old)+')',a);
 a.startSurvival(true);
 a.runState().wave=3;
 assert.ok(a.saveSurvival());
 assert.equal(a.saveData.coreCurrency,20);
 Object.assign(a.runState(),{wave:5,events:2,bosses:1});
 a.finishSurvival();a.finishSurvival();
 assert.equal(a.saveData.coreCurrency,21);
 assert.equal(rules.readSurvival(a.store.get(rules.survivalKey)).recent[0].fragments,13);
 a.startSurvival();
 a.state='playing';a.runState().wave=2;
 a.finishSurvival();
 assert.equal(a.saveData.coreCurrency,22);
});

test('a failed wallet write can be retried without duplicating or losing a reward',()=>{
 const a=arena();
 a.runState().events=1;
 a.persist=()=>false;
 assert.equal(a.saveSurvival(),false);
 assert.equal(a.saveData.coreCurrency,8);
 a.persist=()=>true;
 assert.ok(a.saveSurvival());
 assert.equal(a.saveData.coreCurrency,10);
});

test('Corvus gets a third perk in place of a repair and cannot purchase a saved repair',()=>{
 const a=arena();
 a.core.id='corvus';
 a.levelPerks=()=>['FIRST','SECOND','THIRD','FOURTH'].map(title=>({title,action:()=>{}}));
 a.randomPerks=(list,count)=>list.slice(0,count);
 a.tickSurvival(.1);
 const event=a.runState().event;
 assert.equal(event.stock.length,3);
 assert.equal(event.stock[2].title,'THIRD');
 assert.ok(event.stock.every(item=>!item.repair));
 Object.assign(a.player,{x:event.x,y:event.y});
 event.stock[2]={repair:true,title:'HP REPAIR',cost:15,sold:false};
 a.buySurvivalItem(2);
 assert.equal(a.shards,45);
 assert.ok(!event.stock[2].sold);
});
