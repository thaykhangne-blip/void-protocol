import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {activePrismSummons} from '../src/abilities/ultimateScaling.js';
import * as rules from '../src/systems/survival.js';
import {worlds} from '../src/data/worlds.js';
import {fleetSlots,hostileLimit} from '../src/systems/sector.js';
import {drawSurvivalEvent} from '../src/systems/survivalArt.js';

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
  assert.ok(next.eliteChance>=p.eliteChance&&next.eliteChance<=.36);
  assert.ok(next.interceptChance>=p.interceptChance&&next.interceptChance<=.65);
  assert.ok(next.wardenHull>=p.wardenHull&&next.wardenHull<=24);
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
  const events=Array.from({length:5},()=>rules.nextEncounter(run,()=>i/4));
  assert.deepEqual(events.slice().sort(),['cache','relay','rush','shop','shop']);
  assert.equal(events[1],'shop');
  assert.equal(events[4],'shop');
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
const fragment=readFileSync(new URL('../src/systems/survivalRun.js',import.meta.url),'utf8');
function arena(){
 const noop=()=>{},store=new Map([['void_orb_save_v1','original campaign']]);
 const env={...rules,activePrismSummons,store,worlds,fleetSlots,Set,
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
 assert.equal(boss.maxHp,Math.round(threat.hp*threat.wardenHull));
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

test('a full fleet can still receive a Warden without exceeding the sector budget',()=>{
 const a=arena();
 a.roomTime=420;
 for(let i=0;i<10;i++)a.tickSurvival(1);
 assert.equal(a.enemies.length,hostileLimit);
 assert.equal(a.enemies.filter(e=>e.isMiniBoss).length,1);
 for(let i=0;i<100;i++)a.tickSurvival(1);
 assert.equal(a.enemies.length,hostileLimit);
});

test('all encounter markers draw finite coordinates with and without motion',()=>{
 const operations=[];
 const ctx=new Proxy({globalAlpha:1},{get(obj,key){
  return obj[key]??((...args)=>operations.push([key,...args]));
 }});
 for(const kind of ['cache','relay','shop'])for(const reduced of [false,true]){
  operations.length=0;
  drawSurvivalEvent(ctx,{kind,x:220,y:200,r:90,left:7,duration:15,held:2},{x:30,y:50},440,360,{time:5,reduced});
  assert.ok(operations.some(([op])=>op==='arc'));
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
