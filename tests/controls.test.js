import test from 'node:test';
import assert from 'node:assert/strict';
import { createMovement, movementKey, nextPortal } from '../src/systems/controls.js';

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
