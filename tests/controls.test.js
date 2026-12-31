import test from 'node:test';
import assert from 'node:assert/strict';
import { createMovement, movementKey, flyToPortal } from '../src/systems/controls.js';
import { fireNovaAutoAttack, nextAetherBeam, inAetherBeam } from '../src/abilities/autoAttacks/nova.js';
import { createDrill, drills } from '../src/modes/training.js';

test('WASD normalizes direction, cancels opposing keys and clears input on release',()=>{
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

test('a tap plots a course, WASD takes over and only the inner ring triggers entry',()=>{
 const input=createMovement(),gate={x:300,y:210,r:40},p={x:90,y:210,speed:190};
 const fly=()=>flyToPortal(p,input,[gate],540,420,.02);
 input.course={gate};
 assert.equal(fly(),null);
 assert.ok(p.x>90&&p.x<100);
 const forward=input.flight.vx;
 input.key('KeyA',true);
 assert.equal(input.course,null);
 assert.equal(fly(),null);
 assert.ok(input.flight.vx<forward,'counter-thrust takes over from the tapped course');
 assert.ok(p.x>90,'some forward momentum remains during the turn');
 for(let i=0;i<6;i++)assert.equal(fly(),null);
 assert.ok(p.x<90&&input.flight.vx<0);
 input.key('KeyA',false);
 input.key('KeyD',true);
 while(p.x<250)assert.equal(fly(),null);
 let entered;
 for(let i=0;i<8&&!entered;i++)entered=fly();
 assert.equal(entered,gate);
 input.clear();
 assert.equal(fly(),null);
});

test('a pilot can steer to a farther gate without selecting another on a direct tap course',()=>{
 const m=createMovement(),p={x:120,y:260},a={x:250,y:260,r:38},b={x:440,y:260,r:38};
 m.course={gate:b};
 let entered;
 for(let i=0;i<130&&!entered;i++)entered=flyToPortal(p,m,[a,b],540,420,.016);
 assert.equal(entered,b);
 m.clear();
 assert.equal(m.course,null);
 m.key('KeyS',true);
 for(let i=0;i<200;i++)flyToPortal(p,m,[],540,420,.016);
 assert.ok(p.y<420);
});

test('Aether fires twice, tracking both player and target from the current emitter',()=>{
 const player={x:0,y:0,r:14,damage:25};
 const target={x:201,y:0,r:10,hp:100};
 let locks=0;
 const acquire=()=>{locks++;return target};
 fireNovaAutoAttack({player},{target});
 const first=nextAetherBeam(player,0,acquire);
 assert.ok(inAetherBeam(first,target));
 assert.equal(first.damage,18);
 assert.equal(nextAetherBeam(player,.29,acquire),undefined);
 assert.equal(locks,1);
 player.y=140;
 target.y=-110;
 const second=nextAetherBeam(player,.01,acquire);
 assert.equal(locks,2);
 const distance=Math.hypot(second.x-player.x,second.y-player.y);
 assert.ok(distance>=54&&distance<=78);
 assert.ok(!inAetherBeam(first,target));
 assert.ok(inAetherBeam(second,target));
 assert.equal(second.damage,first.damage);
 assert.equal(player.aetherBeamQueue.length,0);
});

test('Aether reselects after a kill, pierces, and drops shots with no valid target',()=>{
 const player={x:5,y:10,r:10,damage:10,sideCannons:1};
 const target={x:145,y:10,hp:4};
 fireNovaAutoAttack({player},{target});
 const beam=nextAetherBeam(player,0,()=>target,null,()=>0);
 assert.ok(inAetherBeam(beam,{x:300,y:10,hp:1}));
 assert.ok(!inAetherBeam(beam,{x:880,y:10,hp:1}));
 assert.ok(!inAetherBeam(beam,{x:-10,y:10,hp:1}));
 target.hp=0;
 const replacement={x:5,y:160,hp:10};
 const next=nextAetherBeam(player,.3,()=>replacement);
 assert.ok(inAetherBeam(next,replacement));
 assert.ok(!inAetherBeam(next,{...target,hp:4}));
 assert.ok(!inAetherBeam(next,{...replacement,inactive:true}));
 assert.equal(nextAetherBeam(player,.3,()=>null),undefined);
 assert.equal(player.aetherBeamQueue.length,0);
});

test('Aether samples the launch portal at discharge, including both Side Cannons',()=>{
 const player={x:24,y:10,damage:25,sideCannons:2,evoTier:4};
 const target={x:340,y:10,r:8,hp:80};
 const rolls=[.25,0,.5,.5,.25,.2,.75,.9];
 const random=()=>rolls.shift();
 const fire=dt=>nextAetherBeam(player,dt,()=>target,null,random);
 fireNovaAutoAttack({player},{target});
 let last;
 for(let i=0;i<4;i++){
  if(i){
   assert.equal(fire(.25),undefined);
   assert.equal(rolls.length,8-i*2);
   player.x+=10;
  }
  const beam=fire(i?.05:0);
  assert.equal(beam.damage,18);
  assert.equal(beam.length,700);
  assert.equal(beam.extra,i>=2);
  assert.ok(inAetherBeam(beam,target));
  const x=beam.x-player.x,y=beam.y-player.y;
  if(!i){
   assert.ok(Math.abs(x)<1e-8&&y===66);
   // A second enemy intersects the sloped ray only, not the horizontal aim line.
   assert.ok(inAetherBeam(beam,{x:182,y:43,r:8,hp:1}));
   assert.ok(!inAetherBeam(beam,{x:182,y:10,r:8,hp:1}));
  }else assert.ok(x*last.x+y*last.y<=1e-7);
  last={x,y};
 }
 assert.equal(rolls.length,0);
 assert.equal(fire(1),undefined);
});

test('a close cursor cannot place the portal on the aim point or fire backwards',()=>{
 const player={x:0,y:0,damage:25};
 const aim={x:54,y:0};
 fireNovaAutoAttack({player,aim},{});
 const first=nextAetherBeam(player,0,()=>null,null,()=>0);
 assert.ok(Math.abs(first.y)>50,'the first roll would place the portal exactly on the cursor');
 const second=nextAetherBeam(player,.3,()=>null,null,()=>0);
 for(const ray of [first,second]){
  assert.ok(ray.ux>0);
  assert.ok(Math.hypot(aim.x-ray.x,aim.y-ray.y)>50);
  assert.ok(inAetherBeam(ray,{...aim,hp:1}));
 }
});

test('Aether ignores stale aim and hit lists restored from a checkpoint',()=>{
 const player={x:35,y:60,r:15,aetherBeamQueue:[{angle:0,used:['enemy'],beamIndex:1,delay:.12,damage:8}]};
 const target={id:'enemy',x:35,y:-180,hp:40};
 assert.ok(inAetherBeam(nextAetherBeam(player,.12,()=>target),target));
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
  assert.equal(drill.advance(task.delay||2),true);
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
 const first=nextAetherBeam(p,0,()=>null);
 assert.ok(inAetherBeam(first,{...aim,hp:1}));
 const second=nextAetherBeam(p,.3,()=>null,{x:0,y:200});
 assert.ok(inAetherBeam(second,{x:0,y:200,hp:1}));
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
