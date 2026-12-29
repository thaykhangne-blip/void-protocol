import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {worlds,terminus} from '../src/data/worlds.js';
import {routeChoices,campaignRules,routeTier} from '../src/systems/routes.js';
import {layoutRoutes,routeHit} from '../src/systems/routeArt.js';
import {createMovement,flyToPortal} from '../src/systems/controls.js';
import {campaignTitan} from '../src/systems/titans.js';
import {fleetSlots} from '../src/systems/sector.js';
import {mazeCellSize} from '../src/systems/framePolicy.js';
import * as rules from '../src/systems/survival.js';

for(const endless of [false,true]){
 test((endless?'Survival':'Campaign')+' forks offer distinct encounters, all stations and a predictable risk premium',()=>{
  const missions=new Set(),services=new Set();
  let previous={mission:endless?'cache':'singularity'};
  for(let step=2;step<=(endless?120:20);step++){
   const boss=!endless&&step%5===0?'BOSS':null;
   const options={step,endless,previous,boss};
   const gates=routeChoices(options);
   assert.deepEqual(gates,routeChoices(options));
   if(boss){
    assert.equal(gates.length,2);
    assert.deepEqual(gates.map(x=>x.service),['shop','heal']);
    assert.ok(gates.every(g=>g.mission===(step===20?'finalboss':'miniboss')));
   }else{
    assert.equal(new Set(gates.map(x=>x.mission)).size,3);
    assert.ok(gates.every(g=>g.mission!==previous.mission&&g.label&&g.desc&&!g.desc.includes('undefined')));
    assert.ok(gates[2].risk&&gates[2].bonus>gates[0].bonus);
    assert.equal(gates[1].bonus,0);
    if(step===2)assert.equal(gates[1].service,'shop');
    for(const gate of gates)missions.add(gate.mission);
    services.add(gates[1].service);
   }
   previous=gates[0];
  }
  assert.deepEqual(services,new Set(['shop','heal','forge','exchange','event','upgrade']));
  assert.ok(missions.has('storm')&&missions.has('ring'));
  assert.ok(missions.has(endless?'gauntlet':'lockdown'));
 });
}
test('fork selection affects future encounters and progression unlocks tougher objectives',()=>{
 const first=routeChoices({step:2});
 const paths=first.map(previous=>routeChoices({step:3,previous}).map(g=>g.mission).join());
 assert.equal(new Set(paths).size,3);
 assert.equal(routeChoices({step:4,hasPerks:false})[1].service,'upgrade');
 assert.equal(routeChoices({step:4,canForge:()=>false})[1].service,'upgrade');
 assert.equal(routeTier(999,true),4);
 for(const step of [2,3,4]){
  for(const g of routeChoices({step})){
   assert.ok(['horde','singularity','defense','cargo','survival'].includes(g.mission));
  }
 }
 for(const key of ['deliveries','duration','target']){
  assert.ok(campaignRules('cargo',19,0)[key]>campaignRules('cargo',2,0)[key]);
 }
});

test('gates project away from the pilot and stay separated on small, portrait and wide arenas',()=>{
 for(const side of [-1,1])for(const boss of [null,'BOSS']){
  const gates=routeChoices({step:boss?5:2,boss});
  for(const [w,h] of [[540,420],[540,1130],[769,420],[1280,720],[2360,680]]){
   layoutRoutes(gates,w,h,side);
   for(const g of gates){
    assert.ok(g.x>g.r&&g.x+g.r<w&&g.y>g.r&&g.y+g.r<h);
    assert.ok((g.y-h/2)*side>g.r*2);
    assert.equal(gates.filter(p=>routeHit(p,g.x,g.y)).length,1);
    assert.equal(routeHit(g,g.x+g.r,g.y+g.r+10),false);
   }
  }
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

const read=file=>readFileSync(new URL('../src/systems/'+file+'.js',import.meta.url),'utf8');
const campaign=read('campaign');
const section=(a,b)=>campaign.slice(campaign.indexOf('function '+a+'('),campaign.indexOf('function '+b+'('));
function arena(){
 const noop=()=>{};
 const env={...rules,worlds,terminus,routeChoices,campaignRules,layoutRoutes,campaignTitan,fleetSlots,mazeCellSize,
  c:{getAttribute:()=>'',setAttribute:noop},window:{},performance:{now:()=>100},$:()=>({}),
  W:1280,H:720,state:'playing',survival:null,currentWorld:0,room:1,run:1,level:1,cleared:0,
  roomType:'singularity',roomTime:18,player:{x:500,y:300,hp:85,maxHp:100},core:{id:'ember'},
  saveData:{},build:['PERK'],shards:0,shopVisits:0,roomTransition:null,portalTransition:null,
  combatVisuals:{reset:noop},signatures:{reset:noop},movement:createMovement(),flyToPortal,drill:null,camera:{},
  reducedMotion:{matches:false},sfx:noop,updateUI:noop,hideModal:noop,notify:noop,persist:noop,
  world:()=>worlds[0],hardModeActive:()=>false,addShards:n=>env.shards+=n,addEnergy:noop,
  companionCombatState:{},clearRoomProjectiles:noop,clearFlashRoomEffects:noop,
  clearNatureRoomEffects:noop,clearAuralisRoomEffects:noop,xpRequired:()=>50,corporateMemos:[],
  rand:(a,b)=>(a+b)/2,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),forgeOptions:()=>[{}],
  showModal:noop,showVoidForge:noop,chooseUpgrade:noop,showAnomaly:noop,createGeneralPerks:()=>[],
  showShop:()=>env.storeOpen=true,saveRunCheckpoint:()=>env.saved=JSON.stringify(env.player)
 };
 runInNewContext([read('routeRun'),section('makeRoomPlan','restorePhaseFlowStats'),
  section('roomTypeName','clearFlashRoomEffects'),section('randomCargoDock','saveRunCheckpoint'),section('enterRoom','enemyApproach'),section('campaignBossName','continueAfterRoomClear'),
  section('randomCoreEdge','showPortals'),campaign.slice(campaign.indexOf('function beginPortalTransition(')),
  'roomPlan=makeRoomPlan();'].join('\n'),env);
 return env;
}
function jump(a,index){
 a.movement.course={gate:a.portals[index]};
 for(let n=0;n<250&&a.state==='portal';n++)a.updatePortalFlight(.016);
 assert.equal(a.state,'portalTransition');
 a.updateRouteTransition(.6);
 if(a.state==='shop')a.finishPortalRoom();
 a.roomTransition.callback();
 a.roomTransition=null;
}

test('the chosen route actually starts the advertised room, including the four fixed bosses',()=>{
 const seen=new Set();
 for(let room=1;room<20;room++){
  for(let lane=0;lane<3;lane++){
   const a=arena();
   a.room=room;
   if(room>1)a.roomType=room%5===0?'miniboss':'horde';
   a.openRouteFork();
   const gate=a.portals[lane];
   if(!gate)continue;
   jump(a,lane);
   assert.equal(a.room,room+1);
   assert.equal(a.roomType,gate.mission);
   assert.equal(a.state,'playing');
   seen.add(a.roomType);
   if(a.roomType==='miniboss')assert.ok(a.enemies.some(e=>e.type===gate.destination));
   if(a.roomType==='finalboss')assert.equal(a.blackHole.isFinalBoss,true);
   if(a.roomType==='cargo')assert.match(gate.desc,new RegExp(a.cargoRoute.total+' shipments'));
   if(a.roomObjective.hazard){
    assert.match(gate.desc,new RegExp(a.roomObjective.duration+'s'));
    a.completeObjectiveRoom=()=>a.state='collapse';
    a.advanceRoomClock(a.roomObjective.duration);
    assert.equal(a.state,'collapse');
   }
  }
 }
 assert.deepEqual(seen,new Set(['horde','cargo','singularity','defense','survival','escort','ambush',
  'multiObjective','lockdown','challenge','storm','ring','miniboss','finalboss']));
});

test('a saved fork or market reopens without duplicating the clear bonus or losing purchases',()=>{
 const a=arena();
 a.player.route={mission:'horde',lane:2,bonus:30};
 a.openRouteFork();
 assert.equal(a.shards,30);
 a.player=JSON.parse(a.saved);
 a.restoreRouteFork();
 a.movement.course={gate:a.portals[1]};
 for(let n=0;n<250&&a.state==='portal';n++)a.updatePortalFlight(.016);
 a.updateRouteTransition(1);
 assert.ok(a.storeOpen);
 a.shopPurchased.push('repair');
 a.saveRunCheckpoint();
 a.player=JSON.parse(a.saved);
 a.restoreRouteFork();
 assert.equal(a.shards,30);
 assert.deepEqual(a.shopPurchased,['repair']);
 a.finishPortalRoom();a.roomTransition.callback();
 assert.equal(a.room,2);
 assert.equal(a.player.routeFork,undefined);
});
