import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as scaling from '../src/abilities/ultimateScaling.js';
import {cores} from '../src/data/cores.js';
import {fireElementalAutoAttack} from '../src/abilities/autoAttacks/elemental.js';

function fragment(file,begin,end){
 const text=readFileSync(new URL('../src/systems/'+file+'.js',import.meta.url),'utf8');
 return text.slice(text.indexOf(begin),text.indexOf(end,text.indexOf(begin)));
}
const cast=fragment('combat','function resolveUltimateCast()', 'function rainbowCoreColor');
const start=fragment('campaign','function start(resumeSavedRun','function makeRoomPlan');
const types=['ember','flash','frost','nature'];

function arena(){
 const noop=()=>{},hits=[];
 const env={...scaling,cores,hits,core:cores.find(c=>c.id==='elemental'),state:'playing',
  player:{x:0,y:0},energy:100,ultLevel:0,W:960,H:540,elementalSummons:[],
  enemies:[{x:100,hp:50},{x:1000,hp:50}],blackHole:{x:60,hp:75},dist:(a,b)=>Math.abs(a.x-b.x),
  playCoreSound:noop,drill:null,combatVisuals:{cast:noop},applyDamage:(target,n)=>hits.push(n),
  burst:noop,pick:()=>({}),ELEMENTAL_CORE_ELEMENTS:[],notify:noop,updateUI:noop,
  resetRunInterface:noop,endUltimateCinematic:noop,window:{},
  movement:{clear:noop},survival:null,currentWorld:1,saveData:{},persist:noop,
  resetCompanionCombatRuntime:noop,newPlayer:()=>({}),makeRoomPlan:()=>[],enterRoom:noop,
  showCoreSelection:noop,$:()=>({})};
 runInNewContext(cast+'\n'+start,env);
 return env;
}

test('Prism Q fills only four distinct slots and refreshes them across all mastery ranks',()=>{
 const a=arena();
 for(const rank of [0,1,2,3,4,5]){
  a.ultLevel=rank;
  for(let i=0;i<2;i++){
   a.energy=100;
   a.resolveUltimateCast();
   const ids=Array.from(a.elementalSummons,s=>s.coreId);
   assert.equal(ids.length,Math.min(4,rank+1));
   assert.equal(new Set(ids).size,ids.length);
   assert.ok(ids.every(id=>types.includes(id)));
   if(rank>=3)assert.deepEqual(ids.sort(),types);
   for(const summon of a.elementalSummons){
    assert.equal(summon.lifeTimer,12);
    assert.equal(summon.damageMult,rank===5?1.5:1);
    summon.lifeTimer=1;
   }
  }
 }
});

test('Prismatic Cataclysm hits only nearby targets and applies the burst evolution',()=>{
 const a=arena();
 a.resolveUltimateCast();
 assert.equal(a.hits.length,2);
 a.player.elementalUltMult=1.25;
 a.energy=100;
 a.resolveUltimateCast();
 assert.equal(a.hits[2],a.hits[0]*1.25);
});

test('starting over clears Prism allies before choosing a core in either mode',()=>{
 for(const survival of [null,{}]){
  const a=arena();
  a.survival=survival;
  a.ultLevel=5;
  a.resolveUltimateCast();
  assert.equal(a.elementalSummons.length,4);
  a.start();
  assert.equal(a.elementalSummons.length,0);
  assert.equal(a.ultLevel,0);
 }
});

test('checkpoints only restore eligible live Prism allies and keep timers independent',()=>{
 const old=['ember','nova','flash','flash','vengeance','nature'].map(coreId=>({coreId,lifeTimer:5}));
 old.push({coreId:'frost',lifeTimer:0});
 assert.deepEqual(scaling.activePrismSummons(old,'ember',5),[]);
 const restored=scaling.activePrismSummons(old,'elemental',5);
 assert.deepEqual(restored.map(s=>s.coreId),['ember','flash','nature']);
 restored[0].lifeTimer=1;
 assert.equal(old[0].lifeTimer,5);
 assert.equal(scaling.activePrismSummons(old,'elemental',0).length,1);
});

test('only empowered Nature cubes launch the Verdant salvo',()=>{
 let salvos=0;
 for(const name of ['FROST','LIGHTNING','NATURE','FIRE'])for(const elementalEmpowerTimer of [0,10]){
  fireElementalAutoAttack({player:{x:0,y:0,damage:8,shotSpeed:100,elementalEmpowerTimer},
   pick:()=>({name}),bullets:[],sfx:()=>{},launchElementalVerdantSalvo:()=>salvos++},
   {target:{},angle:0,attackProjectileRange:440});
 }
 assert.equal(salvos,1);
});
