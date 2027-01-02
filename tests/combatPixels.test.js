import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {createCombatPixels} from '../src/render/effects/combatPixels.js';
import {evolutionTier} from '../src/render/evolutionArt.js';
import {finishVine,finishCast} from '../src/render/effects/evolvedArt.js';
import {abilityExtent} from '../src/render/abilitySprites.js';

function fixture(){
 const events=[],sheets=[];
 function context(name){
  const stack=[];
  return {
   name,imageSmoothingEnabled:true,shadowBlur:4,
   save(){stack.push([this.imageSmoothingEnabled,this.shadowBlur]);},
   restore(){[this.imageSmoothingEnabled,this.shadowBlur]=stack.pop();},
   clearRect(...args){events.push(['clear',...args]);},
   scale(...args){events.push(['scale',...args]);},
   drawImage(surface,...args){
    assert.equal(surface,sheets[0]);
    assert.equal(this.imageSmoothingEnabled,false);
    assert.equal(this.shadowBlur,0);
    events.push(['blit',...args]);
   }
  };
 }
 const target=context('arena'),brush=context('pixels');
 const layer=createCombatPixels({createElement(){
  const canvas={getContext:()=>brush};
  sheets.push(canvas);
  return canvas;
 }});
 return {layer,events,target,brush,sheets};
}

test('combat passes share one nearest-neighbor surface and skip empty areas',()=>{
 const {layer,events,target,brush,sheets}=fixture();
 const paint=g=>{
  assert.equal(g,brush);
  assert.equal(g.imageSmoothingEnabled,false);
  events.push(['paint']);
 };
 layer.draw(target,641,361,paint);
 layer.include(-100,0,5);
 layer.draw(target,641,361,paint);
 assert.equal(sheets.length,0);
 layer.include(0,0,Infinity);
 layer.draw(target,641,361,paint);
 assert.deepEqual(events,[
  ['clear',0,0,321,181],['scale',.5,.5],['paint'],['blit',0,0,321,181,0,0,642,362]
 ]);
 assert.equal(target.imageSmoothingEnabled,true);
 assert.equal(target.shadowBlur,4);
 events.length=0;
 layer.include(101.4,75,10);
 layer.include(122,95,4);
 layer.draw(target,641,361,paint);
 layer.draw(target,641,361,paint);
 assert.deepEqual(events,[
  ['clear',45,32,18,18],['scale',.5,.5],['paint'],['blit',45,32,18,18,90,64,36,36]
 ]);
 layer.include(0,0,Infinity);
 layer.draw(target,1280,720,paint);
 assert.equal(sheets.length,1);
 assert.deepEqual([sheets[0].width,sheets[0].height],[640,360]);
});

test('a lost combat surface falls back to live painting and resumes on recovery',()=>{
 const {layer,events,target,brush}=fixture();
 for(const lost of [true,false]){
  brush.isContextLost=()=>lost;
  layer.include(32,32,16);
  layer.draw(target,640,360,g=>{
   assert.equal(g,lost?target:brush);
   g.shadowBlur=19;
  });
  assert.equal(target.shadowBlur,4);
 }
 assert.equal(events.filter(([event])=>event==='blit').length,1);
});

test('all playable cores cover full casts and skip expired effects',()=>{
 const p={x:310,y:410},v={time:2};
 for(const {id} of cores){
  assert.equal(abilityExtent(id,p,v,null,[]),0,id);
  assert.equal(abilityExtent(id,p,v,{timer:1},[]),Infinity,id);
  for(const name of ['skillCast','ultimateCast']){
   const cast={...v,[name]:{start:1.8}};
   assert.equal(abilityExtent(id,p,cast,null,[]),Infinity,id);
   assert.equal(abilityExtent(id,p,{...cast,time:4},null,[]),0,id);
  }
 }
 // Veil can outlast both its counter window and the short cast flash.
 assert.ok(abilityExtent('corvus',{...p,skillActive:1,veilWindow:0},v,null,[])>=64);
 assert.ok(abilityExtent('corvus',{...p,crows:7},v,null,[])>=72);
 const moon=abilityExtent('corvus',{...p,sovereign:1,sideCannons:0},v,null,[]);
 assert.ok(moon>=80&&moon<=100);
 assert.ok(abilityExtent('corvus',{...p,sovereign:1,sideCannons:1},v,null,[])>=168);
 assert.ok(abilityExtent('vengeance',{...p,vengeanceUltTimer:1},v,null,[])>=84);
 const empowered={...p,skillLevel:4,frostSkillRelic:2,frostEmpowerTimer:2,frostStormTimer:6};
 assert.ok(abilityExtent('frost',empowered,v,null,[])>=148);
 assert.equal(abilityExtent('frost',p,v,null,[{type:'frostShatter'}]),Infinity);
 assert.equal(abilityExtent('nova',p,v,null,[{type:'aetherTwinBeam'}]),0);
 assert.equal(abilityExtent('nova',p,v,null,[{type:'aetherWell'}]),Infinity);
});

test('player projectiles, signature hits and skill effects share the grid while labels stay native',()=>{
 const {layer,events,target}=fixture();
 const layers=[];
 const record=g=>layers.push(g.name);
 const env={
  evolutionTier,finishVine,ctx:target,W:960,H:540,c:{width:1920},combatPixels:layer,player:{},core:{id:'frost'},camera:{},
  environmentHazards:[],xpDrops:[],lightningArcs:[],lasers:[],dashTrails:[],ultFx:[],
  bullets:[{x:230,y:180,r:3}],skillMissiles:[],enemyShots:[],particles:[],damageTexts:[],
  skillFx:[{type:'frostPulse',radius:50,x:320,y:200},{type:'natureVine',x:8,y:3,tx:10,ty:40,life:1,max:2}],
  signatures:{projectile:()=>false,draw:record,count:0},
  combatVisuals:{count:0,sparkCount:0,drawHits:record,drawSparks(){},
   projectile(g){record(g);return true;},
   beam(g,id,x,y,tx,ty,fade){record(g);assert.deepEqual([id,x,y,tx,ty,fade],['nature',8,3,10,40,.5]);return true;},
   streak(){}},
  saveData:{hud:{simple:false}},drawIceBurst:record,drawParticleBatches(){},drawDamageLabels:record
 };
 runInNewContext(runtimeFile('render/ascension')+'\n'+runtimeFile('render/projectiles')+'\n'+runtimeFile('render/effects'),env);
 env.drawProjectiles();
 env.drawCombatEffects();
 assert.deepEqual(layers,['pixels','pixels','pixels','pixels','pixels','arena']);
 assert.equal(events.filter(([event])=>event==='blit').length,1);
});

test('Q rings and lance origins follow the pilot independently of world impacts',()=>{
 const arcs=[],beams=[];
 const ctx=new Proxy({arc(x,y){arcs.push([x,y]);}},{get:(o,k)=>o[k]??(()=>{})});
 const lance={type:'lightLance',x:55,y:60,tx:410,ty:290};
 const ring={x:55,y:60,r:52,life:.4,max:.6};
 const env={player:{x:314,y:175},combatVisuals:{},
  skillFx:[lance,{...lance,followCore:true}],
  ultFx:[{...ring,type:'shockwave'},{...ring,followCore:true}],
  drawPrismFlight(g,fx,v,origin){beams.push([origin.x,origin.y,fx.tx,fx.ty]);}
 };
 runInNewContext(runtimeFile('render/effects'),env);
 env.drawSkillEffects(ctx);
 assert.deepEqual(arcs,[[55,60],[55,60],[314,175],[314,175]]);
 assert.deepEqual(beams,[[55,60,410,290],[314,175,410,290]]);
});

test('Aether portal beams use their pixel strip without clearing a second canvas',()=>{
 const {layer,target,sheets}=fixture();
 const strip={},beams=[];
 const env={
  evolutionTier,ctx:target,W:1280,H:720,combatPixels:layer,combatVisuals:{reduced:false},
  core:{id:'nova'},player:{ascension:0},signatures:{count:0},abilitySprites:new Map([['nova',{rifts:strip}]]),
  environmentHazards:[],xpDrops:[],lightningArcs:[],lasers:[],dashTrails:[],ultFx:[],
  bullets:[],skillMissiles:[],enemyShots:[],skillFx:[{type:'aetherTwinBeam'}],
  drawPortalBeam:(...args)=>beams.push(args)
 };
 runInNewContext(runtimeFile('render/projectiles'),env);
 env.drawProjectiles();
 assert.equal(sheets.length,0);
 assert.deepEqual(beams,[[target,strip,env.skillFx[0],false,0]]);
});

test('evolution finishes only shade existing cast pixels and expire with the cast',()=>{
 for(const {id} of cores)for(const cast of ['skillCast','ultimateCast']){
  const v={time:.1,[cast]:{start:0,range:340}};
  const p={x:12,y:10,ascension:0};
  let depth=0,marks=0;
  const paint=()=>{assert.equal(g.globalCompositeOperation,'source-atop');marks++;};
  const g=new Proxy({
   save(){depth++;},restore(){depth--;},fill:paint,stroke:paint,
   createRadialGradient(){return {addColorStop(){}};}
  },{get:(o,k)=>o[k]??(()=>{})});
  finishCast(g,id,p,v);
  assert.equal(marks,0);
  let prior=0;
  for(let tier=1;tier<=4;tier++){
   p.ascension=tier*5;
   marks=0;
   finishCast(g,id,p,v);
   assert.ok(marks>prior,id);
   prior=marks;
   assert.equal(depth,0);
  }
  v.time=2;
  marks=0;
  finishCast(g,id,p,v);
  assert.equal(marks,0);
 }
});

test('the pilot, attacks and impacts use the same form, including early Crimson perks',()=>{
 const {layer,target}=fixture(),tiers=[];
 const env={
  ctx:target,W:640,H:360,combatPixels:layer,camera:{},core:{id:'vengeance'},evolutionTier,
  player:{x:50,y:50,ascension:0,evoTier:0,vengeanceBloodFrenzy:true,crimsonRedTide:1},
  lightningArcs:[],lasers:[],dashTrails:[{x:50,y:50}],enemyShots:[],environmentHazards:[],xpDrops:[],
  skillMissiles:[],skillFx:[],ultFx:[],bullets:[{x:90,y:50,r:4,type:'crimson'}],
  combatVisuals:{count:0,sparkCount:0,projectile:()=>true,drawHits:(g,p,t)=>tiers.push(t),drawSparks(){}},
  signatures:{count:0,projectile:()=>false,draw:(g,t)=>tiers.push(t)},
  drawDash:(g,id,trail,v,t)=>tiers.push(t),projectileCore:()=>env.core.id,
  finishShot:(g,id,b,t)=>tiers.push(t),drawEvolutionSignals:(g,t)=>tiers.push(t),drawSkillEffects:(g,t)=>tiers.push(t)
 };
 runInNewContext(runtimeFile('render/projectiles'),env);
 for(const [level,tier] of [[0,2],[5,2],[15,3],[20,4]]){
  env.player.ascension=level;
  tiers.length=0;
  env.drawProjectiles();
  assert.deepEqual(tiers,Array(6).fill(tier));
 }
});
