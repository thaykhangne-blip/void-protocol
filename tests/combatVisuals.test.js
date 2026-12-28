import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAbilitySprites, drawAbilities, emberRadius } from '../src/systems/abilitySprites.js';
import { cores } from '../src/data/cores.js';
import { arenaCursor, CombatVisuals, maxImpacts, projectileCore } from '../src/systems/combatVisuals.js';

import {frameNumber,frames,coreFrames,effectFrames} from '../src/systems/pixelSprites.js';

const shot={height:48},hit={height:80},body={height:48};
const effects = new Map([['ember',{shot,hit,anchor:.825}]]);
const player = Object.freeze({x:0,y:10});

test('the arena hides the cursor during control and restores it for interactive screens',()=>{
 for(const state of ['playing','roomTransition','portalTransition']){
  assert.equal(arenaCursor(state,false),'none');
 }
 assert.equal(arenaCursor('portal',false),'crosshair');
 assert.equal(arenaCursor('portal',true),'pointer');
 for(const state of ['paused','start','settings','levelup','worldselect']){
  assert.equal(arenaCursor(state,true),'auto');
 }
});

test('banking and cast recovery follow elapsed time at different frame rates',()=>{
 function simulate(hz){
  const v=new CombatVisuals(effects);
  v.advance(1/hz,player,false);
  v.cast('ember',player);
  for(let frame=1;frame<=hz/2;frame++){
   v.advance(1/hz,{x:frame*95/hz,y:10},false);
  }
  return v;
 }
 const slow=simulate(30),fast=simulate(120);
 assert.ok(slow.bank>.45&&slow.bank<.5);
 assert.ok(Math.abs(slow.bank-fast.bank)<1e-6);
 assert.ok(Math.abs(slow.kick-fast.kick)<1e-6);
 const previous=fast.time;
 fast.advance(0,player,false);
 assert.equal(fast.time,previous);
 assert.equal(fast.count,0);
});

test('hits debounce per target, expire and leave space for an ultimate even at capacity',()=>{
 const v=new CombatVisuals(effects);
 v.hit('ember',player,false);
 v.hit('ember',player,false);
 assert.equal(v.count,1);
 v.advance(.11,player,false);
 v.hit('ember',player,true);
 assert.equal(v.count,2);
 for(let i=0;i<maxImpacts+10;i++)v.hit('ember',{x:i,y:15},false);
 v.cast('ember',player,true);
 assert.equal(v.count,maxImpacts);
 v.advance(.31,player,false);
 assert.equal(v.count,1);
 v.reset();
 assert.equal(v.count,0);
 v.hit('ember',player,true);
 assert.equal(v.count,1);
});

test('projectiles select the matching sprites and support the built-in fallback',()=>{
 const ids={fire:'ember',ice:'frost',prism:'elemental',crimson:'vengeance',lumine:'remielle',aether:'nova',voidWeaponFireball:'ember'};
 for(const [type,id] of Object.entries(ids))assert.equal(projectileCore({type}),id);
 assert.equal(projectileCore({natureDroneShot:true,type:'fire'}),'nature');
 assert.equal(new CombatVisuals(null).projectile({}, {type:'fire',r:4}),false);
 assert.equal(new CombatVisuals(effects).projectile({}, {type:'other'}),false);
});

test('reduced motion draws a steady core and readable impacts without decorative movement',()=>{
 const drawn=[];
 const ctx={save(){},restore(){},translate(){},drawImage(...args){drawn.push(args);}};
 const v=new CombatVisuals(effects);
 v.advance(.05,player,true);
 v.cast('ember',player,true);
 v.drawBody(ctx,body,{id:'ember'},11,true);
 v.streak(ctx,'ember',0,0,24,50,.5);
 v.drawHits(ctx);
 assert.deepEqual(drawn[0],[body,0,0,48,48,-11,-11,22,22]);
 assert.equal(drawn[1][0],hit);
 assert.equal(drawn[1][1],3*hit.height);
 assert.equal(drawn.length,2);
});

test('animation strips loop by time and freeze on the first frame for reduced motion',()=>{
 for(const [rate,count] of [[10,frames],[16,coreFrames],[24,effectFrames]]){
  for(let i=0;i<count;i++){
   assert.equal(frameNumber((i+.1)/rate,rate,false,count),i);
   assert.equal(frameNumber((i+.1)/rate,rate,true,count),0);
  }
  assert.equal(frameNumber(count/rate,rate,false,count),0);
 }
});

test('shots cycle through a strip and impact frames advance once then expire',()=>{
 const shots=[],hits=[];
 const ctx={save(){},restore(){},translate(){},rotate(){},drawImage(sheet,sx,sy,sw,sh,x){
  if(sheet===shot)assert.equal(x,-30*.825);
  (sheet===shot?shots:hits).push(sx/sheet.height);
 }};
 const v=new CombatVisuals(effects);
 v.hit('ember',player,false);
 for(let i=0;i<65;i++){
  v.drawShot(ctx,'ember',0,0,3,1,30);
  v.drawHits(ctx);
  v.advance(1/120,player,false);
 }
 assert.equal(new Set(shots).size,effectFrames);
 assert.deepEqual([...new Set(hits)],Array.from({length:effectFrames},(_,i)=>i));
 assert.equal(v.count,0);
});

test('all eight cores show E, Q charge and Q release even without the hit atlas',t=>{
 const original=globalThis.document;
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
 const sprites=buildAbilitySprites(cores);
 assert.equal(sprites.size,8);
 const draws=[],rings=[];
 const g={save(){},restore(){},translate(){},rotate(){},beginPath(){},stroke(){},moveTo(){},lineTo(){},fillRect(){},
  drawImage(image){draws.push(image);},arc(x,y,r){rings.push(r);}};
 for(const {id} of cores){
  const v=new CombatVisuals(null);
  function paint(cinematic){
   draws.length=0;
   rings.length=0;
   drawAbilities(g,sprites,id,player,v,cinematic);
   assert.ok(draws.every(image=>image===sprites.get(id).image));
   assert.ok(rings.every(r=>Number.isFinite(r)&&r>=0));
   return draws.length;
  }
  assert.equal(paint(),0);
  v.cast(id,player);
  v.advance(.2,player,false);
  const skill=paint();
  assert.ok(skill>0);
  v.advance(.6,player,false);
  assert.equal(paint(),0);
  assert.ok(paint({timer:.9,duration:1.7})>skill);
  v.cast(id,player,true,425);
  v.advance(.3,player,false);
  assert.ok(paint()>skill);
  v.advance(1,player,false);
  assert.equal(paint(),0);
  v.reset();
  assert.equal(paint(),0);
 }
});

test('Ember renders the damage radius including relic bonuses for the whole skill',()=>{
 const rings=[];
 const g={save(){},restore(){},translate(){},rotate(){},beginPath(){},stroke(){},drawImage(){},arc(x,y,r){rings.push(r);}};
 const v=new CombatVisuals(null);
 const p={...player,skillLevel:2,emberSkillRelic:3,skillActive:1,skillRingTick:.1};
 const sprites=new Map([['ember',{image:hit,color:'#ff7628'}]]);
 v.advance(2,p,true);
 drawAbilities(g,sprites,'ember',p,v);
 assert.equal(emberRadius(p),144);
 assert.deepEqual(rings,[144,144]);
 p.skillActive=0;
 drawAbilities(g,sprites,'ember',p,v);
 assert.equal(rings.length,2);
});

test('continuous normal attacks use animated elemental wakes with a bounded tile count',()=>{
 const draws=[];
 const ctx={save(){},restore(){},translate(){},rotate(){},fillRect(){},drawImage(...args){draws.push(args);}};
 for(const id of ['flash','nova','remielle','nature']){
  const v=new CombatVisuals(new Map([[id,{shot,anchor:.8}]]));
  draws.length=0;
  assert.ok(v.beam(ctx,id,0,0,5000,0,1));
  assert.equal(draws.length,24);
  assert.equal(draws[0][0],shot);
  v.advance(.1,player,false);
  assert.ok(v.beam(ctx,id,0,0,32,8,.6));
  assert.notEqual(draws.at(-1)[1],draws[0][1]);
  assert.equal(v.beam(ctx,id,0,0,0,0,1),false);
  assert.equal(new CombatVisuals(null).beam(ctx,id,0,0,30,0,1),false);
 }
});
