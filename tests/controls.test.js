import test from 'node:test';
import assert from 'node:assert/strict';
import { createMovement, movementKey, nextPortal } from '../src/systems/controls.js';
import { fireNovaAutoAttack, nextAetherBeam, inAetherBeam } from '../src/abilities/autoAttacks/nova.js';
import { createDrill, drills } from '../src/systems/training.js';

test('WASD moves at constant speed, cancels opposing keys and stops on release',()=>{
 const input=createMovement();
 for(const [code,x,y] of [['KeyW',0,-1],['KeyA',-1,0],['KeyS',0,1],['KeyD',1,0]]){
  input.key(code,true);
  assert.deepEqual([input.x,input.y],[x,y]);
  input.key(code,false);
  assert.deepEqual([input.x,input.y],[0,0]);
  assert.deepEqual([input.headingX,input.headingY],[x,y]);
 }
 input.key('KeyW',true);
 input.key('KeyA',true);
 assert.ok(Math.abs(Math.hypot(input.x,input.y)-1)<1e-9);
 assert.ok(input.x===input.y&&input.y<0);
 input.key('KeyD',true);
 assert.deepEqual([input.x,input.y],[0,-1]);
 input.key('KeyS',true);
 assert.deepEqual([input.x,input.y],[0,0]);
 assert.deepEqual([input.headingX,input.headingY],[0,-1]);
 for(const code of ['KeyE','KeyQ','Space','KeyT','ArrowLeft','Escape'])assert.equal(movementKey(code),false);
});

test('losing focus stops movement while a new run also resets dash heading',()=>{
 const input=createMovement();
 input.key('KeyA',true);
 input.clear();
 assert.deepEqual([input.x,input.y,input.headingX,input.headingY],[0,0,-1,0]);
 input.key('KeyW',true);
 assert.deepEqual([input.x,input.y],[0,-1]);
 input.clear(true);
 assert.deepEqual([input.x,input.y,input.headingX,input.headingY],[0,0,1,0]);
});

test('drag tracking ends on release and cannot override WASD',()=>{
 const m=createMovement();
 m.touchAt(1,48,52,{x:48,y:2});
 assert.deepEqual([m.x,m.y],[0,1]);
 m.releaseTouch(2);
 assert.equal(m.updateTouch({x:48,y:51}),1);
 assert.deepEqual([m.x,m.y],[0,0]);
 m.releaseTouch(1);
 assert.equal(m.touch,null);
 m.touchAt(3,100,120,{x:102,y:90});
 m.key('KeyA',true);
 m.touchAt(3,140,30,{x:102,y:90});
 assert.equal(m.touch,null);
 assert.deepEqual([m.x,m.y],[-1,0]);
});

test('WASD reaches every portal in each room layout and respects edges',()=>{
 const gates=[{x:20,y:10},{x:80,y:10},{x:20,y:70},{x:80,y:70}];
 const [a,b,c,d]=gates;
 assert.equal(nextPortal(gates,a,'KeyD'),b);
 assert.equal(nextPortal(gates,b,'KeyS'),d);
 assert.equal(nextPortal(gates,d,'KeyA'),c);
 assert.equal(nextPortal(gates,c,'KeyW'),a);
 assert.equal(nextPortal([a,b],b,'KeyD'),b);
 const bottom={x:50,y:70};
 assert.equal(nextPortal([a,b,bottom],b,'KeyS'),bottom);
 assert.equal(nextPortal([a,b,bottom],bottom,'KeyD'),b);
});

test('Aether fires twice, tracking both player and target from the current emitter',()=>{
 const player={x:0,y:0,r:14,damage:25};
 const target={x:201,y:0,r:10,hp:100};
 let locks=0;
 const acquire=()=>{locks++;return target};
 fireNovaAutoAttack({player},{target});
 const first=nextAetherBeam(player,0,0,acquire);
 assert.ok(inAetherBeam(first,target));
 assert.equal(first.damage,18);
 assert.equal(nextAetherBeam(player,.29,.29,acquire),undefined);
 assert.equal(locks,1);
 player.y=140;
 target.y=-110;
 const second=nextAetherBeam(player,.01,.30,acquire);
 assert.equal(locks,2);
 assert.ok(Math.abs(second.y-player.y)<=player.r+2.5);
 assert.ok(!inAetherBeam(first,target));
 assert.ok(inAetherBeam(second,target));
 assert.equal(second.damage,first.damage);
 assert.equal(player.aetherBeamQueue.length,0);
});

test('Aether reselects after a kill, pierces, and drops shots with no valid target',()=>{
 const player={x:5,y:10,r:10,damage:10,sideCannons:1};
 const target={x:145,y:10,hp:4};
 fireNovaAutoAttack({player},{target});
 const beam=nextAetherBeam(player,0,0,()=>target);
 assert.ok(inAetherBeam(beam,{x:300,y:10,hp:1}));
 assert.ok(!inAetherBeam(beam,{x:880,y:10,hp:1}));
 assert.ok(!inAetherBeam(beam,{x:-10,y:10,hp:1}));
 target.hp=0;
 const replacement={x:5,y:160,hp:10};
 const next=nextAetherBeam(player,.3,.3,()=>replacement);
 assert.ok(inAetherBeam(next,replacement));
 assert.ok(!inAetherBeam(next,target));
 assert.ok(!inAetherBeam(next,{...replacement,inactive:true}));
 assert.equal(nextAetherBeam(player,.3,.6,()=>null),undefined);
 assert.equal(player.aetherBeamQueue.length,0);
});

test('Aether ignores stale aim and hit lists restored from a checkpoint',()=>{
 const player={x:35,y:60,r:15,aetherBeamQueue:[{angle:0,used:['enemy'],beamIndex:1,delay:.12,damage:8}]};
 const target={id:'enemy',x:35,y:-180,hp:40};
 assert.ok(inAetherBeam(nextAetherBeam(player,.12,1,()=>target),target));
});

test('training waits for each distinct action and acknowledges completion once',()=>{
 assert.deepEqual(drills.map(task=>task.id),['move','dash','attack','skill','ultimate','portal']);
 for(const [index,task] of drills.entries()){
  const drill=createDrill(index);
  for(const {id} of drills)if(id!==task.id)assert.equal(drill.record(id),false);
  assert.equal(drill.advance(120),false);
  assert.equal(drill.record(task.id),true);
  if(task.id==='attack'){
   assert.equal(drill.done,false);
   assert.equal(drill.advance(120),false);
   drill.record(task.id);
  }
  assert.equal(drill.done,true);
  assert.equal(drill.record(task.id),false);
  assert.equal(drill.advance(.1),false);
  assert.equal(drill.advance(2),true);
  assert.equal(drill.advance(2),false);
  assert.equal(createDrill(index).count,0);
 }
});

test('LMB taps buffer one attack, holds track the cursor, and clears stop both',()=>{
 const m=createMovement();
 m.key('KeyW',true);
 m.pressFire(4,10,20);
 m.releaseFire(4);
 m.releaseFire(4,true); // implicit lostpointercapture after pointerup
 assert.deepEqual(m.takeAim(),{x:10,y:20});
 assert.equal(m.takeAim(),null);
 m.pressFire(4,120,40);
 assert.deepEqual(m.takeAim(),{x:120,y:40});
 m.aimAt(4,3,15);
 m.aimAt(2,60,30);
 assert.deepEqual(m.takeAim(),{x:3,y:15});
 assert.equal(m.y,-1);
 m.releaseFire(4);
 assert.equal(m.takeAim(),null);
 m.pressFire(3,15,15);
 m.releaseFire(3,true);
 assert.equal(m.takeAim(),null);
 for(const release of [true,false]){
  m.pressFire(4,10,20);
  if(release)m.releaseFire(4);
  m.clear(true);
  assert.equal(m.takeAim(),null);
 }
});

test('manually aimed Aether volleys follow a held cursor and still fire into open space',()=>{
 const p={x:0,y:0,r:10,damage:25};
 const aim={x:100,y:0};
 fireNovaAutoAttack({player:p,aim},{target:null});
 const first=nextAetherBeam(p,0,0,()=>null);
 assert.ok(first.ux>.99);
 const second=nextAetherBeam(p,.3,.3,()=>null,{x:0,y:200});
 assert.ok(second.uy>.99);
 assert.equal(p.aetherBeamQueue.length,0);
});

test('mouse aim remains available for the target ring without firing on hover or release',()=>{
 const m=createMovement();
 m.aimAt(2,80,100);
 assert.deepEqual(m.cursor,{x:80,y:100});
 assert.equal(m.takeAim(),null);
 m.pressFire(2,80,100);
 m.aimAt(2,85,114);
 assert.deepEqual(m.takeAim(),m.cursor);
 m.releaseFire(2);
 assert.equal(m.fire,null);
 assert.deepEqual(m.cursor,{x:85,y:114});
 m.aimAt(2,99,124);
 assert.deepEqual(m.cursor,{x:99,y:124});
 assert.equal(m.takeAim(),null);
 m.clear();
 assert.equal(m.cursor,null);
});
