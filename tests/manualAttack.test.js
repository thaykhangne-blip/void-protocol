import {fireCinderBarrage,guideCinderFireball} from '../src/abilities/autoAttacks/cinder.js';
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

test('all playable cores fire into open space at the usual rate without rewards or on-attack triggers',()=>{
 const fail=()=>assert.fail('empty space triggered a targeted effect');
 for(const core of cores){
  const player={x:0,y:0,hp:80,maxHp:80,damage:10,fireRate:.5,shots:1,baseShots:1,shotSpeed:400,
   phaseFlowAttackCount:2,prismEcho:true,prismEchoCount:4,voidWeaponOnPrimaryAttack:fail,elementalEmpowerTimer:3};
  const attacks=[];
  const ctx={core,player,reapCrescent:(target,angle)=>attacks.push({target,angle}),bullets:[],skillFx:[],energy:0,addEnergy:fail,applyDamage:fail,
   launchElementalVerdantSalvo:fail,firePhaseFlowAttack:fail,enemies:[],getPrimaryAttackTarget:()=>null,
   CORE_TARGET_RANGE:440,sfx:()=>{},pick:items=>items[0],ELEMENTAL_CORE_ELEMENTS:[{name:'NATURE'}],
   addLightningArc:(from,to)=>attacks.push(to)};
  assert.equal(executeAutoAttack(ctx),null);
  ctx.aim={x:0,y:-710};
  assert.equal(executeAutoAttack(ctx),2,core.id);
  if(core.id==='flash')assert.ok(attacks[0].x===0&&Math.abs(attacks[0].y+440)<1e-8);
  else if(core.id==='corvus')assert.deepEqual(attacks,[{target:null,angle:-Math.PI/2}]);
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


test('Cinder Oath fires centered or paired shots at the selected target at every rank',()=>{
 const boss={x:200,y:55,hp:500};
 const enemy={x:390,y:120,hp:100};
 for(const manual of [true,false])for(const homing of [0,1])for(let rank=1;rank<=5;rank++){
  const bullets=[],player={x:12,y:55,damage:20,fireRate:1,shots:1,shotSpeed:400,homingProjectiles:homing};
  const ctx={player,core:{id:'ember'},aim:manual?enemy:null,enemies:[enemy],blackHole:boss,
   coreTargetRange:440,CORE_TARGET_RANGE:440,nearestTarget:()=>boss,bullets,addEnergy(){},sfx(){}};
  ctx.getPrimaryAttackTarget=()=>getPrimaryAttackTarget(ctx);
  player.voidWeaponOnPrimaryAttack=target=>fireCinderBarrage(bullets,player,target,rank,440);
  executeAutoAttack(ctx);
  const volley=bullets.filter(b=>b.fromVoidWeapon);
  const focus=manual?enemy:boss;
  assert.equal(volley.length,rank<3?1:2);
  let offset=0;
  for(const b of volley){
   assert.equal(b.homingTarget,focus);
   assert.ok(Math.abs((focus.x-b.x)*b.vy-(focus.y-b.y)*b.vx)<1e-7);
   offset+=(b.y-player.y)*(focus.x-player.x)-(b.x-player.x)*(focus.y-player.y);
   assert.equal(b.damage,player.damage*.42);
   assert.equal(b.rangeLeft,880);
  }
  assert.ok(Math.abs(offset)<1e-8);
  if(volley.length===2)assert.ok(Math.hypot(volley[0].x-volley[1].x,volley[0].y-volley[1].y)>20);
 }
});

test('both Barrage fireballs converge on a moving target, even across a large final step',()=>{
 for(const hz of [30,60,144]){
  const target={x:250,y:10,hp:25},shots=[];
  fireCinderBarrage(shots,{x:0,y:0,shotSpeed:890,damage:10},target,5,440);
  for(let i=0;i<hz;i++){
   if(i<hz*.3)target.y+=290/hz;
   for(const shot of shots){
    const travel=guideCinderFireball(shot,1/hz,[target],null);
    assert.ok(travel>=0&&travel<=1/hz);
    shot.x+=shot.vx*travel;shot.y+=shot.vy*travel;
   }
  }
  for(const shot of shots)assert.ok(Math.hypot(target.x-shot.x,target.y-shot.y)<1e-7);
 }
});

test('lost Barrage shots coast and never turn on a replacement enemy or boss',()=>{
 for(const loss of ['dead','removed','inactive']){
  const target={x:90,y:20,hp:10},next={...target,y:120},shots=[];
  fireCinderBarrage(shots,{x:0,y:0,shotSpeed:400,damage:12},target,3,440);
  if(loss==='dead')target.hp=0;
  if(loss==='inactive')target.inactive=true;
  for(const b of shots){
   const vx=b.vx,vy=b.vy;
   guideCinderFireball(b,.02,loss==='removed'?[next]:[target,next],null);
   guideCinderFireball(b,.02,[next],next);
   assert.equal(b.homingTarget,null);
   assert.equal(b.coasting,true);
   assert.ok(b.life<=.24);
   assert.deepEqual([b.vx,b.vy],[vx,vy]);
  }
 }
});
