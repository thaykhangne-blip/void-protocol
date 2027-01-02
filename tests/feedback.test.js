import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {campaignRules} from '../src/modes/routes.js';
import {runtimeFile} from './runtimeSource.js';
import {advanceTitan,campaignTitan} from '../src/modes/titans.js';
import {advanceHollowSun,positionHollowSun} from '../src/modes/hollowSun.js';

function combat(...files){
 const noop=()=>{};
 const calls=[];
 const env={calls,sfx:(...args)=>calls.push(args),enemies:[],enemyShots:[],room:10,
  roomType:'miniboss',enemyMoveFactor:()=>1,resolveDefeatedEnemies:noop,hardModeActive:()=>false,
  tickVoidBurst:noop,advanceTitan,advanceHollowSun,aetherRendAttackMultiplier:()=>1,damagePlayer:noop,
  survival:null,core:{id:'frost'},player:{x:480,y:270,r:10},CORE_TARGET_RANGE:440,
  notify:noop,addEnergy:noop,burst:noop,roomObjective:{},dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)};
 runInNewContext(files.map(name=>runtimeFile('loop/'+name)).join('\n'),env);
 return env;
}

test('directional wind-ups sound once and a titan reports each burst, not each projectile',()=>{
 const a=combat('enemies');
 const unit={x:700,y:270,hp:100,maxHp:100,speed:0,frozen:0,cd:0,r:8};
 a.enemies=[{...unit,role:'artillery'},{...unit,x:260,role:'rammer'}];
 for(let i=0;i<10;i++)a.updateEnemyFleet(.02);
 assert.deepEqual(a.calls,[['aim_warning',.5],['rush_warning',-.5]]);
 a.enemies=[{...unit,...campaignTitan(0,10),isMiniBoss:true,minionTimer:10}];
 a.calls.length=0;
 for(let i=0;i<80;i++)a.updateEnemyFleet(.02);
 assert.equal(a.enemyShots.length,12);
 assert.deepEqual(a.calls.map(c=>c[0]),['boss_aim','boss_volley','boss_volley']);
});

test('Hollow Sun distinguishes a phase change during a jet warning from the actual firing',()=>{
 const a=combat('singularity');
 const sun={hp:100,maxHp:100,minionTimer:9};
 positionHollowSun(sun,960,540);
 sun.jetTimer=0;
 a.updateSingularity(.02,sun);
 sun.hp=55;
 for(let i=0;i<90;i++)a.updateSingularity(.02,sun);
 assert.deepEqual(a.calls.map(c=>c[0]),['boss_aim','boss_phase','boss_volley']);
});

test('objective pickups are edge-triggered even while the player stays on the marker',()=>{
 const a=combat('objectives');
 const far={x:100,y:20,r:10};
 a.roomType='lockdown';
 a.keyNodes=[{...a.player,index:1},far];
 for(let i=0;i<8;i++)a.updateObjectives(.02);
 a.roomType='multiObjective';
 a.roomObjective=campaignRules(a.roomType,a.room,0);
 a.objectiveNodes=[{...a.player,progress:a.roomObjective.duration-.05,label:'A'},{...far,progress:0}];
 a.updateObjectives(.04);
 assert.deepEqual(a.calls,[['key_pickup']]);
 for(let i=0;i<8;i++)a.updateObjectives(.02);
 assert.deepEqual(a.calls,[['key_pickup'],['objective']]);
});

test('a delivery plays just the highest reward once, including skip and reduced motion',()=>{
 for(const reduced of [false,true]){
  const cues=[],nodes={modal:{},skipDelivery:{focus(){},isConnected:true},voidTenPullAction:{focus(){}}};
  let timeout;
  const a={$:id=>nodes[id],state:'voidShop',reducedMotion:{matches:reduced},
   setTimeout:cb=>{timeout=cb;},clearTimeout(){},sfx:id=>cues.push(id),icon:()=>'',saveData:{coreCurrency:0}};
  runInNewContext(runtimeFile('ui/deliveries'),a);
  a.deliveryCard=()=>'';
  a.showDeliveryResults(Array.from({length:10},(_,i)=>({rarity:i===6?'legendary':'rare'})),()=>{});
  if(!reduced){
   assert.deepEqual(cues,['supply_scan']);
   nodes.skipDelivery.onclick();
   timeout();
  }
  assert.deepEqual(cues,reduced?['supply_legendary']:['supply_scan','supply_legendary']);
 }
});
