import {enemyArmor,singularityArmor} from '../src/systems/armor.js';
import {runtimeSource} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {worlds,terminus} from '../src/data/worlds.js';
import {routeChoices,campaignRules,routeTier} from '../src/modes/routes.js';
import {layoutRoutes,routeHit} from '../src/render/world/routeArt.js';
import {layoutStation,nearDock,stationDockAt} from '../src/render/world/stationArt.js';
import {createMovement,flyToPortal} from '../src/systems/controls.js';
import {campaignTitan} from '../src/modes/titans.js';
import {fleetSlots} from '../src/systems/sector.js';
import {mazeCellSize} from '../src/systems/framePolicy.js';
import * as rules from '../src/modes/survival.js';

test('Campaign forks offer distinct encounters, all stations and a predictable risk premium',()=>{
 const missions=new Set(),services=new Set();
 let previous={mission:'singularity'};
 for(let step=2;step<=20;step++){
  const boss=step%5===0?'BOSS':null;
  const options={step,previous,boss};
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
 assert.ok(missions.has('lockdown'));
});

test('fork selection affects future encounters and progression unlocks tougher objectives',()=>{
 const first=routeChoices({step:2});
 const paths=first.map(previous=>routeChoices({step:3,previous}).map(g=>g.mission).join());
 assert.equal(new Set(paths).size,3);
 assert.equal(routeChoices({step:4,hasPerks:false})[1].service,'upgrade');
 assert.equal(routeChoices({step:4,canForge:()=>false})[1].service,'upgrade');
 assert.equal(routeTier(999),4);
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

const read=file=>runtimeSource(file);
const campaign=read('campaign');
const section=(a,b)=>campaign.slice(campaign.indexOf('function '+a+'('),campaign.indexOf('function '+b+'('));
function arena(){
 const noop=()=>{};
 const env={...rules,enemyArmor,singularityArmor,worlds,terminus,routeChoices,campaignRules,layoutRoutes,campaignTitan,fleetSlots,mazeCellSize,
  c:{getAttribute:()=>'',setAttribute:noop},window:{},performance:{now:()=>100},$:()=>({}),
  W:1280,H:720,state:'playing',survival:null,currentWorld:0,room:1,run:1,level:1,cleared:0,
  roomType:'singularity',roomTime:18,player:{x:500,y:300,hp:85,maxHp:100},core:{id:'ember'},
  saveData:{},build:['PERK'],shards:0,shopVisits:0,roomTransition:null,portalTransition:null,
  combatVisuals:{reset:noop},signatures:{reset:noop},movement:createMovement(),flyToPortal,drill:null,camera:{},
  reducedMotion:{matches:false},sfx:noop,updateUI:noop,hideModal:noop,notify:noop,persist:noop,
  world:()=>worlds[0],hardModeActive:()=>false,addShards:n=>env.shards+=n,addEnergy:noop,
  companionCombatState:{},clearRoomProjectiles:noop,clearFlashRoomEffects:noop,
  clearNatureRoomEffects:noop,clearAuralisRoomEffects:noop,xpRequired:()=>50,corporateMemos:[],
  rand:(a,b)=>(a+b)/2,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  station:null,layoutStation,nearDock,stationDockAt,energy:0,
  canBuyRepair:()=>env.player.hp<env.player.maxHp,
  restoreHull:n=>env.player.hp=Math.min(env.player.hp+n,env.player.maxHp),
  marketItems:()=>[{id:'repair',title:'Hull',cost:20,buy:()=>env.restoreHull(20)},
   ...Array.from({length:5},(_,i)=>({id:'item'+i,title:'Offer '+i,cost:36,buy:noop}))],
  marketCost:n=>n,forgeOptions:()=>[{id:'boost',title:'Boost',cost:25,apply:()=>env.build.push('Boost')}],
  chooseUpgrade:()=>[{title:'Lab'}],createGeneralPerks:()=>[{title:'New perk'}],perkAvailable:()=>true,
  syncCoreRelics:noop,grantPerk:(build,p)=>build.push(p.title),
  showModal:()=>assert.fail('station opened a menu'),saveRunCheckpoint:()=>env.saved=JSON.stringify(env.player)
 };
 runInNewContext([read('routeRun'),read('stationRun'),section('makeRoomPlan','restorePhaseFlowStats'),
  section('roomTypeName','clearFlashRoomEffects'),section('randomCargoDock','saveRunCheckpoint'),section('enterRoom','enemyApproach'),section('campaignBossName','continueAfterRoomClear'),
  section('randomCoreEdge','showPortals'),campaign.slice(campaign.indexOf('function beginPortalTransition(')),
  'roomPlan=makeRoomPlan();'].join('\n'),env);
 return env;
}
function leaveStation(a){
 a.movement.course={gate:a.station.exit};
 for(let n=0;n<250&&a.state==='station';n++)a.updateStation(.016);
 assert.equal(a.state,'portalTransition');
 a.updateRouteTransition(.6);
 assert.equal(a.station,null);
}
function jump(a,index){
 a.movement.course={gate:a.portals[index]};
 for(let n=0;n<250&&a.state==='portal';n++)a.updatePortalFlight(.016);
 assert.equal(a.state,'portalTransition');
 a.updateRouteTransition(.6);
 if(a.state==='station')leaveStation(a);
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
   if(a.roomType==='multiObjective'){
    assert.equal(a.roomObjective.duration,3);
    assert.equal(a.objectiveNodes.length,3);
    assert.match(gate.desc,/3s each/);
   }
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
 assert.equal(a.state,'station');
 const repair=a.station.docks.find(d=>d.id==='repair');
 const expensive=a.station.docks.find(d=>d.id==='item0');
 const stock=Array.from(a.station.docks,d=>d.id);
 assert.match(a.dockStatus(expensive),/NEED 6/);
 a.interactStation(repair);
 assert.equal(a.shards,30);
 a.aimStation(repair,null,true);
 for(let i=0;i<110;i++)a.updateStation(.016);
 assert.equal(nearDock(a.station),repair);
 assert.equal(a.shards,30);
 a.aimStation(repair,null,true);
 assert.equal(a.shards,10);
 assert.equal(a.player.hp,100);
 const pos={...a.station.pilot};
 a.player=JSON.parse(a.saved);
 a.restoreRouteFork();
 assert.deepEqual({...a.station.pilot},pos);
 const sold=nearDock(a.station);
 assert.equal(a.dockStatus(sold),'SOLD');
 assert.deepEqual(Array.from(a.station.docks,d=>d.id),stock);
 a.shards+=30;
 a.interactStation(sold);
 assert.equal(a.shards,40);
 assert.ok(!a.station.canReroll);
 a.cycleStation(1);
 assert.deepEqual(Array.from(a.station.docks,d=>d.id),stock);
 leaveStation(a);a.roomTransition.callback();
 assert.equal(a.room,2);
 assert.equal(a.player.routeFork,undefined);
});

test('market rolls draw unique offers and avoid a fixed rotation even with a small catalog',()=>{
 const {rollMarket}=arena();
 const ids=Array.from({length:20},(_,i)=>'offer'+i);
 const first=rollMarket(ids,[],()=>0);
 const last=rollMarket(ids,[],()=>.999);
 assert.deepEqual([...first],ids.slice(0,6));
 assert.deepEqual([...last],ids.slice(-6).reverse());
 for(let n=0;n<=ids.length;n++){
  const catalog=ids.slice(0,n);
  const next=rollMarket(catalog,first,()=>0);
  assert.equal(next.length,Math.min(n,6));
  assert.equal(new Set(next).size,next.length);
  assert.ok(next.every(id=>catalog.includes(id)));
  if(n>6)assert.ok(next.some(id=>!first.includes(id)));
  if(n>12)assert.ok(next.every(id=>!first.includes(id)));
  assert.deepEqual(catalog,ids.slice(0,n));
 }
});

test('the center terminal, Q/R and new visits reroll while saves and reflow keep the selection',()=>{
 const a=arena();
 const catalog=Array.from({length:20},(_,i)=>({id:'item'+i,title:'Offer '+i,cost:10,buy:()=>{}}));
 a.marketItems=()=>[...catalog,{id:'max',title:'Capped',rank:()=>2,maxRank:2,cost:30}];
 a.shards=100;
 const enter=()=>{
  a.openRouteFork();
  a.movement.course={gate:a.portals.find(g=>g.service==='shop')};
  for(let i=0;i<250&&a.state==='portal';i++)a.updatePortalFlight(.016);
  a.updateRouteTransition(.6);
  assert.equal(a.state,'station');
 };
 const stock=()=>Array.from(a.station.items,it=>it.id);
 const fresh=prior=>{
  assert.equal(new Set(stock()).size,6);
  assert.ok(stock().every(id=>id!=='max'&&!prior.includes(id)));
 };
 enter();
 const first=stock();
 const center=a.station.docks.find(d=>d.cycle);
 assert.equal(center.title,'REROLL STOCK');
 a.aimStation(center,null,true);
 for(let i=0;i<120;i++)a.updateStation(.016);
 a.aimStation(center,null,true);
 fresh(first);
 const rolled=stock();
 layoutStation(a.station,540,420);
 assert.deepEqual(stock(),rolled);
 a.player=JSON.parse(a.saved);a.restoreRouteFork();
 assert.deepEqual(stock(),rolled);
 const bought=a.station.items[0];
 a.aimStation(bought,null,true);
 for(let i=0;i<120;i++)a.updateStation(.016);
 a.interactStation(bought);
 assert.equal(a.shards,90);
 for(const step of [-1,1,-1,1]){
  const previous=stock();
  a.cycleStation(step);
  fresh(previous);
  assert.ok(!stock().includes(bought.id));
  assert.equal(a.shards,90);
 }
 const final=stock();
 leaveStation(a);a.roomTransition.callback();a.roomTransition=null;
 a.room=4;
 enter();
 fresh(final);
 assert.equal(a.shopVisits,2);
 assert.equal(a.player.routeFork.purchased,undefined);
});

test('forge inventory still pages forward and backward without rerolling',()=>{
 const a=arena();
 a.forgeOptions=()=>Array.from({length:7},(_,i)=>({id:String(i),title:'Upgrade '+i,cost:15}));
 a.player.routeFork={gates:[{service:'forge'}],choice:0};
 a.restoreRouteFork();
 a.cycleStation(-1);
 const [last,cycle]=a.station.docks;
 assert.equal(last.title,'Upgrade 6');
 assert.equal(stationDockAt(a.station,cycle),cycle);
 assert.equal(stationDockAt(a.station,last),last);
 a.cycleStation(1);
 assert.equal(a.station.docks[0].id,'0');
});

test('all six services need a nearby interaction and leave the pilot free to exit',()=>{
 for(const [room,service] of [[1,'shop'],[2,'heal'],[3,'forge'],[5,'event'],[6,'exchange'],[7,'upgrade']]){
  const a=arena();
  const cues=[];a.sfx=cue=>cues.push(cue);
  a.room=room;a.shards=100;a.player.hp=32;
  a.openRouteFork();
  const gate=a.portals[1];
  assert.equal(gate.service,service);
  a.movement.course={gate};
  for(let i=0;i<250&&a.state==='portal';i++)a.updatePortalFlight(.016);
  a.updateRouteTransition(.6);
  assert.equal(a.state,'station');
  const dock=service==='shop'?a.station.docks.find(d=>d.id==='repair'):a.station.docks[0];
  const arrival=[a.player.x,a.player.y];
  a.aimStation(dock,null,true);
  for(let i=0;i<120;i++)a.updateStation(.016);
  assert.deepEqual([a.player.x,a.player.y],arrival);
  assert.equal(nearDock(a.station),dock);
  assert.equal(a.shards,100);
  assert.equal(a.player.hp,32);
  a.interactStation(dock);
  if(service==='exchange'){
   assert.deepEqual(a.build,['PERK']);
   a.interactStation(dock);
   assert.deepEqual(a.build,['New perk']);
  }
  if(service==='upgrade')assert.deepEqual(a.build,['PERK','Lab']);
  if(service==='forge')assert.deepEqual(a.build,['PERK','Boost']);
  assert.equal(a.shards,({shop:80,forge:75,event:135})[service]??100);
  assert.equal(a.player.hp,({heal:72,shop:52})[service]??32);
  assert.equal(cues.at(-1),({shop:'repair',heal:'repair',exchange:'reroll',forge:'forge'})[service]??'objective');
  assert.ok(a.dockStatus(dock));
  a.interactStation(dock);
  assert.equal(cues.at(-1),'unavailable');
  if(service==='event'){
   assert.equal(a.dockStatus(a.station.docks[1]),'CLAIMED');
   a.player=JSON.parse(a.saved);a.restoreRouteFork();
   assert.equal(a.dockStatus(a.station.docks[1]),'CLAIMED');
  }
  assert.equal(a.state,'station');
  leaveStation(a);
  a.roomTransition.callback();
  assert.equal(a.roomType,gate.mission);
 }
});

test('all terminal counts leave the stock control and exit reachable after resizing',()=>{
 for(const [w,h] of [[1280,720],[540,420],[540,1150],[1600,540]]){
  for(let n=1;n<=18;n++){
   const s={bay:{page:0,u:.5,v:.698},pilot:{},items:Array.from({length:n},()=>({})),exit:{}};
   const seen=new Set();
   for(let p=0;p<Math.ceil(n/6);p++){
    s.bay.page=p;
    layoutStation(s,w,h);
    assert.equal(stationDockAt(s,s.exit),s.exit);
    for(const d of s.docks){
     assert.equal(stationDockAt(s,d),d);
     assert.ok(d.x>d.r&&d.y>d.r&&d.x+d.r<w&&d.y+d.r<h);
     if(!d.cycle)seen.add(d);
     Object.assign(s.pilot,{x:d.x,y:d.y});
     assert.equal(nearDock(s),d);
    }
   }
   assert.equal(seen.size,n);
  }
 }
});

test('portal openings are staggered, survive reflow and cannot capture a pilot early',()=>{
 for(const reduced of [true,false]){
  const gates=[{},{},{}];
  layoutRoutes(gates,960,540,-1);
  const gate=gates[2],p={x:gate.x,y:gate.y};
  const m=createMovement();
  m.course={gate};
  assert.equal(flyToPortal(p,m,gates,960,540,.1,reduced),null);
  if(!reduced)assert.ok(gates[0].opening>gate.opening);
  const age=gate.opening;
  layoutRoutes(gates,960,540,-1);
  assert.equal(gate.opening,age);
  assert.equal(m.course.gate,gate);
  let elapsed=.1,entered=null;
  while(!entered&&elapsed<1.1){
   entered=flyToPortal(p,m,gates,960,540,.01,reduced);elapsed+=.01;
  }
  assert.equal(entered,gate);
  assert.ok(reduced?elapsed<.2:elapsed>.9);
  assert.equal(m.course,null);
 }
});

test('Corvus can choose resources wherever another core would get a repair gate',()=>{
 for(const step of [3,5,10,15,20]){
  const options={step,boss:step===3?null:'BOSS'};
  const original=routeChoices(options);
  const gates=routeChoices({...options,canRepair:false});
  assert.equal(original[1].service,'heal');
  assert.equal(gates[1].service,'event');
  assert.match(gates[1].benefit,/energy/);
  assert.deepEqual(gates.map(g=>g.mission),original.map(g=>g.mission));
 }
});
