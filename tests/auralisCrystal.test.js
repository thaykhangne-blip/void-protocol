import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceCrystalFlight} from '../src/abilities/auralisCrystal.js';

const crystal=()=>({x:0,y:0,age:3,life:5,homing:true});
const enemy=()=>({x:180,y:0,r:10,hp:100,id:'first'});
const noRetarget=()=>assert.fail('A launched crystal tried to select a new target');

test('a charged crystal can wait for its first enemy and follow that enemy until impact',()=>{
 const c=crystal(),first=enemy();
 assert.equal(advanceCrystalFlight(c,.1,[],null,()=>null),null);
 assert.equal(c.x,0);
 assert.equal(c.life,4.9);
 advanceCrystalFlight(c,.1,[first],null,()=>first);
 assert.equal(c.x,36);
 first.x=36;first.y=90;
 advanceCrystalFlight(c,.1,[first],null,noRetarget);
 assert.equal(c.x,36);
 assert.equal(c.y,36);
 advanceCrystalFlight(c,.1,[first],null,noRetarget);
 assert.equal(advanceCrystalFlight(c,.05,[first],null,noRetarget),first);
});

test('dying targets never redirect a crystal to a surviving enemy or a later spawn',()=>{
 for(const immediate of [true,false]){
  const c=crystal(),first=enemy(),next={...enemy(),x:120,y:10,id:'new'};
  advanceCrystalFlight(c,.1,[first],null,()=>first);
  first.x=36;first.y=150;
  advanceCrystalFlight(c,.1,[first],null,noRetarget);
  first.hp=0;
  assert.equal(advanceCrystalFlight(c,.1,immediate?[first,next]:[],null,noRetarget),null);
  assert.equal(c.x,36);
  assert.equal(c.y,72);
  assert.equal(c.targetRef,null);
  assert.equal(c.targetId,null);
  assert.ok(c.coasting);
  assert.ok(c.life>0&&c.life<.3);
  const restored=JSON.parse(JSON.stringify(c));
  assert.equal(advanceCrystalFlight(restored,.3,[next],null,noRetarget),null);
  assert.equal(restored.life,0);
  assert.equal(restored.x,36);
  assert.ok(Math.abs(restored.y-156)<1e-8);
 }
});

test('despawning the target or disabling a singularity also ends tracking',()=>{
 const target=enemy(),c=crystal();
 advanceCrystalFlight(c,.05,[target],null,()=>target);
 advanceCrystalFlight(c,.05,[{...target}],null,noRetarget);
 assert.equal(c.coasting,true);
 const q=crystal(),well=enemy();
 advanceCrystalFlight(q,.1,[],well,()=>well);
 well.inactive=true;
 advanceCrystalFlight(q,.1,[enemy()],well,noRetarget);
 assert.equal(q.targetCore,false);
 assert.equal(q.x,72);
 assert.equal(q.coasting,true);
});

test('legacy saves use the last known coordinates when no velocity was recorded',()=>{
 const c={...crystal(),targetRef:{...enemy(),hp:0}};
 advanceCrystalFlight(c,.1,[],null,noRetarget);
 assert.equal(c.x,36);
 assert.ok(c.coasting);
 const missing={...crystal(),targetId:'gone'};
 advanceCrystalFlight(missing,.1,[enemy()],null,noRetarget);
 assert.equal(missing.life,0);
});
