import test from 'node:test';
import assert from 'node:assert/strict';
import {cores} from '../src/data/cores.js';
import {executeAutoAttack} from '../src/abilities/autoAttacks/execute.js';
import {getPrimaryAttackTarget} from '../src/abilities/targeting.js';

test('pointer priority respects range, live targets, aiming through a pack and automatic priority',()=>{
 const boss={hp:5,x:-90,y:0},enemy={hp:9,x:150,y:0,r:12};
 const distant={hp:8,x:550,y:0},near={hp:4,x:50,y:0,r:8};
 const context={player:{x:0,y:0},core:{id:'nova'},coreTargetRange:440,nearestTarget:()=>boss,
  enemies:[near,enemy,distant],blackHole:boss};
 assert.equal(getPrimaryAttackTarget(context),boss);
 assert.equal(getPrimaryAttackTarget({...context,aim:{x:151,y:2}}),enemy);
 assert.equal(getPrimaryAttackTarget({...context,aim:distant}),near);
 near.inactive=true;enemy.hp=0;
 assert.equal(getPrimaryAttackTarget({...context,aim:distant}),null);
 assert.equal(getPrimaryAttackTarget({...context,core:{id:'ember'},aim:distant}),distant);
 assert.equal(getPrimaryAttackTarget({...context,aim:boss}),boss);
});

test('all eight cores fire into open space at the usual rate without rewards or on-attack triggers',()=>{
 const fail=()=>assert.fail('empty space triggered a targeted effect');
 for(const core of cores){
  const player={x:0,y:0,hp:80,maxHp:80,damage:10,fireRate:.5,shots:1,baseShots:1,shotSpeed:400,
   phaseFlowAttackCount:2,prismEcho:true,prismEchoCount:4,voidWeaponOnPrimaryAttack:fail,elementalEmpowerTimer:3};
  const attacks=[];
  const ctx={core,player,bullets:[],skillFx:[],energy:0,addEnergy:fail,applyDamage:fail,
   launchElementalVerdantSalvo:fail,firePhaseFlowAttack:fail,enemies:[],getPrimaryAttackTarget:()=>null,
   CORE_TARGET_RANGE:440,sfx:()=>{},pick:items=>items[0],ELEMENTAL_CORE_ELEMENTS:[{name:'NATURE'}],
   addLightningArc:(from,to)=>attacks.push(to)};
  assert.equal(executeAutoAttack(ctx),null);
  ctx.aim={x:0,y:-710};
  assert.equal(executeAutoAttack(ctx),2,core.id);
  if(core.id==='flash')assert.ok(attacks[0].x===0&&Math.abs(attacks[0].y+440)<1e-8);
  else if(core.id==='nature')assert.ok(Math.abs(ctx.skillFx[0].ty+440)<1e-8);
  else if(core.id==='nova')assert.equal(player.aetherBeamQueue.length,2);
  else assert.ok(ctx.bullets[0].vy<0);
 }
});

test('manual Homing Guidance holds the aimed target, and leaves open shots on course',()=>{
 const boss={x:-100,y:0,hp:500},enemy={x:100,y:0,hp:25};
 const player={x:0,y:0,damage:10,fireRate:1,shots:2,shotSpeed:400,homingProjectiles:1};
 const bullets=[{homingTarget:boss}];
 const ctx={player,core:{id:'ember'},aim:enemy,enemies:[enemy],blackHole:boss,CORE_TARGET_RANGE:440,
  getPrimaryAttackTarget:()=>enemy,bullets,addEnergy:()=>{},sfx:()=>{}};
 executeAutoAttack(ctx);
 executeAutoAttack({...ctx,aim:{x:0,y:80},getPrimaryAttackTarget:()=>null});
 assert.equal(bullets.length,5);
 assert.equal(bullets[0].homingTarget,boss);
 for(const [i,b] of bullets.entries()){
  if(i===0)continue;
  assert.equal(b.homingTargetLocked,true);
  assert.equal(b.homingTarget,i<=2?enemy:null);
 }
});
