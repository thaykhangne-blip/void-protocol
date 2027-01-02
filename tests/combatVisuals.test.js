// The crow cast stencil is generated separately from the eight legacy cells.
const buildAbilitySprites=(cores,atlas,lens,flame)=>buildSprites(cores,atlas,lens,flame,
  {createElement:()=>({getContext:()=>({fillRect(){}})})});
import {finishShot,finishBolt,finishVine} from '../src/render/effects/evolvedArt.js';
import {drawCoreLight,drawDash,drawConduit} from '../src/render/effects/elementFx.js';
import {drawCorvusEffect,drawRavenBrand} from '../src/render/cores/corvusFx.js';
import {drawFrostWard} from '../src/render/cores/frostFx.js';
import {drawIceField,drawIceStatus,drawIceBurst,frostRadius} from '../src/render/effects/castArts.js';
import {drawReaction} from '../src/render/effects/weaponReactions.js';
import {drawPrismAllies} from '../src/render/cores/prism/prismFx.js';
import {drawBleed,drawCrimsonImpact,drawBloodGuard,drawBloodHost} from '../src/render/cores/crimson/crimsonFx.js';
import {drawFlashArc,drawShockCage} from '../src/render/cores/flash/flashFx.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAbilitySprites as buildSprites, abilityExtent, drawAbilities, drawSunFace, emberRadius } from '../src/render/abilitySprites.js';
import { cores } from '../src/data/cores.js';
import {createRendLabels} from '../src/render/cores/aether/rend.js';
import {drawPortalBeam} from '../src/render/cores/aether/aetherRifts.js';
import {aetherShadowRadius} from '../src/render/cores/aether/aetherArt.js';
import { arenaCursor, CombatVisuals, maxImpacts, projectileCore } from '../src/render/combatVisuals.js';

import {voidWeapons} from '../src/data/voidWeapons.js';
import {aetherScale,drawCrest,evolutionTier,paintEvolution} from '../src/render/evolutionArt.js';
import {SignatureFx} from '../src/render/effects/signatureFx.js';
import {panGroup} from '../src/systems/sector.js';
import {combatStrip,coreSpriteFrame,frameNumber,frames,coreFrames,effectFrames} from '../src/render/pixelSprites.js';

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

test('all playable cores show E, Q charge and Q release even without the hit atlas',t=>{
 const original=globalThis.document;
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
 const sprites=buildAbilitySprites(cores,null,null,{width:2048,height:128});
 assert.equal(sprites.size,cores.length);
 const draws=[],rings=[];
 const g={save(){},restore(){},translate(){},rotate(){},ellipse(){},scale(){},fill(){},bezierCurveTo(){},quadraticCurveTo(){},beginPath(){},stroke(){},moveTo(){},lineTo(){},fillRect(){},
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

test('Aether animates the disk without an aura, banking or a change in shadow size',()=>{
 const {v,g,ops}=combatFixture();
 const sheet={width:128*32,height:128};
 function paint(dashing){
  ops.length=0;
  v.drawBody(g,sheet,{id:'nova'},20,dashing);
  assert.deepEqual(ops.map(([op])=>op),['save','drawImage','restore']);
  const [,image,frame,...rest]=ops[1];
  assert.equal(image,sheet);
  assert.deepEqual(rest,[0,128,128,-20,-20,40,40]);
  return frame;
 }
 const start=paint(false);
 v.cast('nova',player);
 v.advance(.13,{x:12,y:18},false);
 assert.notEqual(paint(true),start);
 v.advance(.1,player,true);
 assert.equal(paint(false),0);
});

test('Aether keeps the capture boundary accurate as the disk grows and motion is reduced',()=>{
 const sprites=buildAbilitySprites(cores,{});
 const v=new CombatVisuals(null);
 const p={...player,aetherBlackSunRadiusBonus:.25};
 const fx={type:'aetherBlackSun',x:30,y:50,radius:200,life:4,max:10,capturedEnemies:new Set()};
 function paint(reduced){
  const rings=[],disk=[],rotations=[],moves=[],phases=[];
  const g={globalAlpha:1,save(){},restore(){},beginPath(){},stroke(){},fillRect(){},
   translate(x,y){moves.push([x,y]);},rotate(a){rotations.push(a);},
   drawImage(sheet,...args){assert.ok(args.every(Number.isFinite));},
   ellipse(...args){assert.ok(args.every(Number.isFinite));disk.push(args[2]);phases.push(args[5]);},
   arc(x,y,r){rings.push(r);}
  };
  v.advance(.15,p,reduced);
  drawAbilities(g,sprites,'nova',p,v,null,[fx]);
  return {rings,disk,rotations,moves,phases};
 }
 const start=paint(false);
 assert.deepEqual(start.rings,[250]);
 assert.deepEqual(start.moves[0],[p.x,p.y]);
 assert.ok(!start.moves.some(([x,y])=>x===30&&y===40));
 assert.ok(start.disk[0]>0);
 fx.capturedEnemies.add(1);
 const growing=paint(false);
 assert.ok(growing.disk[0]>start.disk[0]);
 assert.deepEqual(growing.rings,start.rings);
 assert.deepEqual(start.rotations,growing.rotations,'fixed disk inclination');
 assert.notDeepEqual(start.phases,growing.phases,'filaments orbit independently');
 assert.deepEqual(paint(true),paint(true));
 Object.assign(fx,{type:'aetherStasis',phase:'moving'});
 const moving=paint(false);
 assert.deepEqual(moving.rings,[200]);
 assert.deepEqual(moving.moves[1],[30,40]);
 Object.assign(fx,{type:'aetherCollapse',life:.35,max:.72});
 const collapse=paint(false);
 assert.equal(collapse.disk.length,0);
 assert.ok(collapse.rings[0]>0&&collapse.rings[0]<=200);
 fx.life=0;
 assert.deepEqual(paint(false).rings,[]);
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

test('each core lights its own shots and casts, with Ember on its flame strip instead of the phoenix cells',()=>{
 const atlas={},flame={width:2048,height:128},sprites=buildAbilitySprites(cores,atlas,null,flame);
 const tiles=new Set(),lights=new Map(cores.map(({id})=>[id,{id}]));
 const v=new CombatVisuals(new Map(cores.map(({id})=>[id,{shot,hit,anchor:.8}])),lights);
 const calls=[],stack=[];
 const ctx={
  globalAlpha:1,globalCompositeOperation:'source-over',
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
  restore(){[this.globalAlpha,this.globalCompositeOperation]=stack.pop();},
  translate(){},rotate(){},ellipse(){},scale(){},fill(){},bezierCurveTo(){},quadraticCurveTo(){},arc(){},beginPath(){},moveTo(){},lineTo(){},fillRect(){},stroke(){},
  drawImage(image,...args){
   assert.ok(args.every(Number.isFinite));
   assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
   if(image===atlas){
    const [x,y,w,h]=args;
    assert.ok(x>=0&&x+w<=512&&y>=0&&y+h<=512);
    tiles.add(x+','+y);
   }
   if(image.id)assert.equal(this.globalCompositeOperation,'lighter');
   calls.push([image,...args]);
  }
 };
 for(const {id} of cores){
  v.reset();
  function check(draw){
   calls.length=0;
   draw();
   assert.ok(calls.some(([image])=>image===lights.get(id)),id);
   assert.equal(stack.length,0);
   assert.equal(ctx.globalCompositeOperation,'source-over');
   if(id==='ember')assert.ok(!calls.some(([image])=>image===atlas));
   return calls.filter(([image])=>image===(id==='ember'?flame:id==='corvus'?sprites.get(id).image:atlas));
  }
  check(()=>v.drawShot(ctx,id,10,20,1,0,40));
  check(()=>v.beam(ctx,id,10,20,180,20,.6));
  v.cast(id,player);
  v.advance(.12,player,false);
  check(()=>v.drawHits(ctx));
  const paint=()=>drawAbilities(ctx,sprites,id,player,v);
  const e=check(paint);
  v.advance(.15,player,false);
  assert.notDeepEqual(check(paint),e);
  check(()=>drawAbilities(ctx,sprites,id,player,v,{timer:.85,duration:1.7}));
  v.cast(id,player,true,370);
  v.advance(.38,player,false);
  const q=check(paint);
  assert.ok(q.length>e.length);
  v.advance(.1,player,true);
  calls.length=0;
  paint();
  assert.equal(calls.length,1);
  assert.equal(calls[0][0],id==='ember'?lights.get(id):id==='corvus'?sprites.get(id).image:atlas);
 }
 assert.equal(tiles.size,14);
 assert.ok(!tiles.has('0,0')&&!tiles.has('0,128'));
});

test('Frost traces its collision orbit and the Aether field follows its moving center',()=>{
 const atlas={},sprites=buildAbilitySprites(cores,atlas),v=new CombatVisuals(null);
 const positions=[];
 const g={save(){},restore(){},translate(x,y){positions.push([x,y]);},rotate(){},
  beginPath(){},ellipse(){},arc(){},fillRect(){},stroke(){},drawImage(){}};
 v.advance(.2,player,true);
 drawAbilities(g,sprites,'frost',{...player,frostStormTimer:4,frostIcicleAngle:0},v);
 assert.equal(positions.length,7);
 assert.deepEqual(positions[1],[82,0]);
 assert.ok(Math.abs(positions[2][1]-62*Math.sin(Math.PI/3))<1e-9);
 positions.length=0;
 const fx={type:'aetherStasis',phase:'moving',life:2,x:100,y:150,radius:160};
 drawAbilities(g,sprites,'nova',player,v,null,[fx]);
 assert.deepEqual(positions[1],[100,140]);
});

const signatures=new Map(cores.map(c=>[c.id,{shot,pieces:hit,anchor:.8}]));
function combatFixture(reduced=false){
 const v=new CombatVisuals(effects);
 v.advance(.01,player,reduced);
 const fx=new SignatureFx(signatures,v);
 const ops=[];
 const g=new Proxy({},{
  get(obj,key){return obj[key]??((...args)=>ops.push([key,...args]));}
 });
 return {fx,v,g,ops};
}

test('every Q release follows movement in both motion settings with no cast-point offset',()=>{
 const sprites=buildAbilitySprites(cores,{},null,{width:2048,height:128});
 for(const reduced of [false,true])for(const {id} of cores){
  const {g,v,ops}=combatFixture(reduced);
  g.createLinearGradient=()=>({addColorStop(){}});
  const pilot={x:280,y:320,hp:80,maxHp:100};
  v.cast(id,pilot,true,371);
  v.advance(.25,pilot,reduced);
  function paint(x,y){
   ops.length=0;
   drawAbilities(g,sprites,id,{...pilot,x,y},v,null,[],960,640);
   const translations=ops.filter(([op])=>op==='translate');
   assert.deepEqual(translations.shift(),['translate',x,y],id);
   assert.ok(translations.every(([,a,b])=>Number.isFinite(a)&&Number.isFinite(b)),id);
   return translations;
  }
  assert.deepEqual(paint(280,320),paint(421,372),id);
 }
});

test('the Q burst moves on the current frame while enemy impacts stay put',()=>{
 const {g,v,ops}=combatFixture();
 v.cast('ember',player,true);
 v.hit('ember',{x:35,y:61,r:12},false);
 v.drawHits(g,{x:224,y:175});
 assert.deepEqual(ops.filter(([op])=>op==='translate'),[['translate',224,175],['translate',35,61]]);
});

test('Rampage carries its winged eye for the shield timer and stays visible near the top edge',()=>{
 const sprites=buildAbilitySprites(cores,{});
 for(const reduced of [false,true]){
  const {g,v,ops}=combatFixture(reduced);
  v.cast('vengeance',player,true);
  v.advance(2,player,reduced);
  function paint(y,vengeanceUltTimer){
   ops.length=0;
   drawAbilities(g,sprites,'vengeance',{x:130,y,vengeanceUltTimer},v);
   return ops.filter(([op])=>op==='translate');
  }
  assert.deepEqual(paint(50,12).slice(0,2),[['translate',130,50],['translate',0,52]]);
  assert.deepEqual(paint(300,11).slice(0,2),[['translate',130,300],['translate',0,-52]]);
  assert.equal(paint(300,0).length,1);
 }
});

test('the four crests move independently of the body and Crimson grows with exclusive perks',()=>{
 for(const {id} of cores){
  const {g,ops}=combatFixture();
  drawCrest(g,id,0,22,.1);
  assert.equal(ops.length,0);
  const frames=new Set();
  for(let n=1;n<=4;n++){
   const p=id==='vengeance'?{vengeanceLastRites:n-1,vengeanceBloodConversion:true}:{evoTier:n};
   assert.equal(evolutionTier(id,p),n);
   for(const time of [.1,.35]){
    drawCrest(g,id,n,22,time);
    if(id==='nova')assert.deepEqual(ops,[],'Aether has no evolution overlays');
    else frames.add(JSON.stringify(ops));
    ops.length=0;
   }
  }
  assert.equal(frames.size,id==='nova'?0:8,id);
 }
 assert.equal(evolutionTier('vengeance',{vengeanceRedHarvest:3,vengeanceBloodFrenzy:true,vengeanceLastRites:3}),4);
});

test('only live matching passives use signature effects, with independent fragment trajectories',()=>{
 for(const w of voidWeapons.filter(w=>w.signatureCoreId)){
  const id=w.signatureCoreId;
  const {g,ops,fx,v}=combatFixture();
  const p={voidWeaponPassive:w.passive.effectId};
  for(const c of cores)assert.equal(fx.enabled(p,c.id),id===c.id);
  assert.equal(fx.enabled({},id),false);
  assert.equal(new SignatureFx(null,v).enabled(p,id),false);
  fx.emit(id,{x:44,y:51},33);
  const frames=[];
  for(const t of [.12,.1]){
   fx.advance(t);
   fx.draw(g);
   const paths=ops.filter(([op])=>op==='translate').slice(1);
   assert.equal(new Set(paths.map(p=>JSON.stringify(p))).size,8,id);
   assert.equal(ops.filter(([op])=>op==='drawImage').length,8);
   frames.push(paths);
   ops.length=0;
  }
  assert.notDeepEqual(frames[0],frames[1]);
  fx.advance(1);
  assert.equal(fx.count,0);
 }
});

test('Last Light, First Dawn fires and blooms without drawing its orbit',()=>{
 for(const reduced of [false,true]){
  const {g,ops,fx,v}=combatFixture(reduced);
  const pilot={voidWeaponPassive:'last-light-first-dawn',voidWeaponRank:3};
  const b={x:10,y:22,vx:100,vy:5,lightFeather:true};
  assert.equal(fx.projectile(g,{},'remielle',b,{x:0,y:0}),false);
  for(let i=0;i<5;i++){
   v.advance(.02,player,reduced);
   b.x+=2;
   assert.equal(fx.projectile(g,pilot,'remielle',b,{x:1,y:4}),true);
  }
  assert.equal(ops.filter(([op])=>op==='drawImage').length,5);
  assert.equal(ops.some(([op])=>op==='lineTo'),!reduced);
  assert.ok(fx.hit(pilot,'remielle',{x:62,y:24},'LUMOX'));
  assert.ok(fx.hit(pilot,'remielle',{x:88,y:27},'DAWN FEATHER'));
  fx.advance(.1);ops.length=0;fx.draw(g);
  assert.equal(ops.filter(([op])=>op==='drawImage').length,16);
  assert.equal(ops.some(([op])=>op==='bezierCurveTo'),!reduced);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  fx.advance(1);assert.equal(fx.count,0);
 }
});

test('a chain follows the sector and makes contact in hit order after the moving front',()=>{
 const {g,ops,fx}=combatFixture();
 const a={x:10,y:11},b={x:60,y:11},c={x:60,y:61};
 fx.emit('flash',b,31,a);
 fx.emit('flash',c,25,b,.065);
 panGroup(fx.pool,6,9,fx.count);
 b.x+=400;
 fx.advance(.0325);
 fx.draw(g);
 assert.deepEqual(ops.filter(([op])=>op==='translate'),[['translate',4,2],['translate',25,0]]);
 assert.equal(ops.filter(([,img])=>img===hit).length,0);
 ops.length=0;
 fx.advance(.06);
 fx.draw(g);
 assert.ok(ops.some(([op,x,y])=>op==='translate'&&x===54&&y===2));
 assert.ok(ops.some(([,img])=>img===hit));
 assert.equal(ops.filter(([,img])=>img===shot).length,1);
});

test('a homing wake stays in world coordinates, reset clears history and reduced motion skips trails',()=>{
 for(const reduced of [true,false]){
  const {g,ops,fx,v}=combatFixture(reduced);
  const p={voidWeaponPassive:'cinder-oath'},b={x:60,y:50,vx:120,vy:12};
  assert.equal(fx.projectile(g,p,'ember',b,{x:0,y:0}),false);
  b.fromVoidWeapon=true;
  assert.equal(fx.projectile(g,p,'ember',b,{x:0,y:0}),true);
  v.advance(.04,player,reduced);
  b.x+=12;b.y+=2;
  fx.projectile(g,p,'ember',b,{x:6,y:8});
  assert.equal(ops.some(([op,x,y])=>op==='lineTo'&&x===54&&y===42),!reduced);
  fx.reset();
  assert.equal(fx.trails.has(b),false);
 }
});

test('signature feedback is bounded, reuses slots and does not duplicate rapid hits',()=>{
 const {fx}=combatFixture();
 const p={voidWeaponPassive:'stillpoint'};
 assert.equal(fx.hit(p,'frost',player,'BURN'),false);
 for(let i=0;i<12;i++)assert.equal(fx.hit(p,'frost',player,'GLACIAL SHATTER'),true);
 assert.equal(fx.count,1);
 for(let i=0;i<200;i++)fx.emit('nova',player,120);
 assert.equal(fx.count,32);
 const previous=new Set(fx.pool);
 fx.advance(1);
 assert.equal(fx.count,0);
 fx.emit('nature',player,26);
 assert.ok(previous.has(fx.pool[0]));
});

test('only equipped Aether gets the Eventide satellite, with a stationary reduced-motion orbit',()=>{
 for(const reduced of [true,false]){
  const {fx,v,g,ops}=combatFixture(reduced);
  const p={x:100,y:140,evoTier:4,voidWeaponPassive:'eventide-array'};
  const draws=[];
  const icon=(ctx,...args)=>{draws.push(args);return true;};
  fx.orbit(g,p,'ember',icon);
  fx.orbit(g,player,'nova',icon);
  assert.equal(draws.length,0);
  fx.orbit(g,p,'nova',icon);
  assert.deepEqual(draws,[['eventide-array',0,0,24]]);
  assert.ok(!ops.some(([op,x,y])=>op==='arc'&&x===0&&y===0),'the old black disk must not fill the space around the shard');
  assert.equal(ops.some(([key])=>key==='ellipse'),!reduced);
  const first=ops.findLast(([key])=>key==='translate');
  assert.ok(Math.hypot(first[1],first[2])>40);
  ops.length=0;
  v.advance(.2,p,reduced);
  fx.orbit(g,p,'nova',icon);
  const second=ops.findLast(([key])=>key==='translate');
  if(reduced)assert.deepEqual(first,second);
  else assert.notDeepEqual(first,second);
 }
});

test('matching signatures share their orbit art across the selector and arena',()=>{
 for(const w of voidWeapons.filter(w=>w.signatureCoreId)){
  const id=w.signatureCoreId;
  const {g,ops,fx}=combatFixture();
  const canvas={width:128,getContext:()=>g},draws=[];
  const icon=(ctx,key)=>{draws.push(key);return true;};
  const p={x:0,y:0,voidWeaponPassive:w.passive.effectId};
  for(const c of cores){
   if(c.id===id)continue;
   fx.portrait(canvas,c.id,w.id,icon,0,false);
   fx.orbit(g,p,c.id,icon);
  }
  fx.portrait(canvas,id,undefined,icon,0,false);
  assert.equal(draws.length,0);
  fx.portrait(canvas,id,w.id,icon,.25,false);
  fx.orbit(g,p,id,icon,4);
  assert.deepEqual(draws,[w.id,w.id]);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  ops.length=0;
  fx.portrait(canvas,id,w.id,icon,0,true);
  const first=ops.splice(0);
  fx.portrait(canvas,id,w.id,icon,4,true);
  assert.deepEqual(ops,first);
 }
});

test('Prism Paradox orbits on both screens as one upright crystal, with reduced motion support',()=>{
 const {fx,g,ops,v}=combatFixture();
 const canvas={width:128,getContext:()=>g};
 const p={x:64,y:64,voidWeaponPassive:'prism-paradox'};
 v.glow=()=>assert.fail('Prism should only draw the crystal');
 for(const portrait of [true,false]){
  const sample=(time,reduced=false)=>{
   v.time=time;
   v.reduced=reduced;
   const icon=(_g,id,x,y,size)=>{ops.push(['crystal',id,x,y,size]);return true;};
   if(portrait)fx.portrait(canvas,'elemental','prism-paradox',icon,time,reduced);
   else fx.orbit(g,p,'elemental',icon);
   assert.deepEqual(ops.map(op=>op[0]),['save','translate','rotate','translate','rotate','crystal','restore']);
   assert.equal(ops[5][1],'prism-paradox');
   assert.equal(ops[2][1]+ops[4][1],0);
   assert.deepEqual(ops[1],['translate',64,64]);
   const [,x,y]=ops[3];
   ops.length=0;
   return [x,y];
  };
  const positions=Array.from({length:32},(_,i)=>sample(i/6));
  for(const axis of [0,1]){
   assert.ok(positions.some(pos=>pos[axis]>32));
   assert.ok(positions.some(pos=>pos[axis]<-32));
  }
  assert.deepEqual(sample(0,true),sample(4,true));
 }
});

test('Flash special arcs follow the original hits, animate between them, pan once and expire',()=>{
 const blue={shot:{height:48},hit:{height:80},anchor:.8};
 const v=new CombatVisuals(new Map([['flash',{shot,hit,anchor:.8,blue}]]));
 v.advance(.3,player,false);
 const arc={pts:[{x:5,y:12},{x:48,y:2},{x:76,y:5},{x:98,y:30}],life:.31,maxLife:.36};
 function paint(){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  drawFlashArc(g,arc,v);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  for(const [, ...args] of ops)assert.ok(args.every(x=>typeof x!=='number'||Number.isFinite(x)));
  return ops;
 }
 for(const kind of ['shock','chain','thunderChain','thunder']){
  Object.assign(arc,{kind,life:.31});
  const points=structuredClone(arc.pts);
  const first=paint();
  assert.deepEqual(first,paint());
  const sheet=kind.startsWith('thunder')?blue.shot:shot;
  const frames=first.filter(([op])=>op==='drawImage');
  assert.ok(frames.length>0);
  assert.ok(frames.every(frame=>frame[1]===sheet));
  assert.ok(frames.every(frame=>frame.at(-1)===(kind==='thunder'?60:32)));
  assert.ok(first.some(([op,x,y])=>op==='lineTo'&&x===98&&y===30));
  arc.life-=1/120;
  assert.notDeepEqual(first,paint());
  assert.deepEqual(arc.pts,points);
 }
 panGroup([arc],8,-5);
 assert.ok(paint().some(([op,x,y])=>op==='ellipse'&&x===90&&y===35));
 v.reduced=true;
 const reduced=paint();
 assert.ok(!reduced.some(([op])=>op==='drawImage'||op==='ellipse'));
 assert.equal(reduced.filter(([op])=>op==='lineTo').length,3);
 arc.life=0;
 assert.deepEqual(paint(),[]);
});

test('Charged and normal Flash bolts use identical paths, animation frames and impact sizes',()=>{
 const blue={shot:{height:48},hit:{height:80},anchor:.8};
 const art=new Map([['flash',{shot,hit,anchor:.8,blue}]]);
 const pts=[{x:5,y:12},{x:48,y:2},{x:98,y:30}];
 function paint(charged,reduced,life){
  const {g,ops}=combatFixture();
  const v=new CombatVisuals(art);
  v.advance(.07,player,reduced);
  g.globalAlpha=1;
  drawFlashArc(g,{pts,kind:charged?'charged':undefined,life,maxLife:.19},v);
  v.hit(charged?'flashBlue':'flash',pts.at(-1),false);
  v.drawHits(g);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  const expected=charged?blue:{shot,hit};
  assert.ok(ops.some(([op,img])=>op==='drawImage'&&img===expected.shot));
  assert.ok(ops.some(([op,img])=>op==='drawImage'&&img===expected.hit));
  return ops.map(([op,img,...args])=>op==='drawImage'?[op,img.height,...args]:[op,img,...args]);
 }
 for(const reduced of [false,true])for(const life of [.19,.11,.025]){
  assert.deepEqual(paint(true,reduced,life),paint(false,reduced,life));
 }
});

test('Without sprite sheets only the color changes on charged bolts, including reduced motion',()=>{
 const pts=[{x:0,y:0},{x:40,y:10},{x:95,y:20}];
 function paint(kind,reduced){
  const {g,ops}=combatFixture();
  const v=new CombatVisuals(null);
  v.reduced=reduced;
  g.globalAlpha=1;
  drawFlashArc(g,{pts,kind,life:.12,maxLife:.19},v);
  const color=g.strokeStyle;
  ops.length=0;
  drawFlashArc(g,{pts,kind,life:0,maxLife:.19},v);
  assert.deepEqual(ops,[]);
  return color;
 }
 for(const reduced of [false,true]){
  assert.equal(paint(undefined,reduced),'#ffe875');
  assert.equal(paint('charged',reduced),'#86dcff');
  assert.equal(paint('thunderChain',reduced),'#86dcff');
 }
});

test('Flash stun markers track a moving enemy and the field responds to the strike timer',()=>{
 const v=new CombatVisuals(null);
 const sprites=buildAbilitySprites(cores,{});
 const enemy={x:80,y:70,r:10,stunned:1},pilot={...player,flashFieldTimer:7,flashFieldTick:.62};
 function paint(){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  drawShockCage(g,enemy,v);
  drawAbilities(g,sprites,'flash',pilot,v);
  return ops;
 }
 v.advance(.1,pilot,false);
 const a=paint();
 assert.deepEqual(a,paint());
 pilot.flashFieldTick=.1;
 assert.notDeepEqual(a,paint());
 enemy.x=130;
 assert.ok(paint().some(([op,x,y])=>op==='translate'&&x===130&&y===70));
 v.advance(.1,pilot,true);
 const steady=paint();
 v.advance(.3,pilot,true);
 assert.deepEqual(steady,paint());
 pilot.flashFieldTimer=0;
 assert.equal(paint().filter(([op])=>op==='arc').length,3);
});

test('Crimson blades follow velocity, distinguish bonus and Surge shots, and retain the signature trail',()=>{
 const {g,v,ops,fx}=combatFixture();
 const b=Object.freeze({x:40,y:10,vx:0,vy:-200,r:13,type:'crimson',vengeanceBlade:true});
 const p=Object.freeze({...player,bloodlettingTimer:12,voidWeaponPassive:'blood-dividend'});
 const blades=()=>ops.filter(([op])=>op==='bezierCurveTo');
 assert.equal(v.projectile(g,b,0,player),true); // no Crimson atlas in this fixture
 const basic=blades();
 assert.ok(basic.length>0);
 assert.ok(ops.some(([op,a])=>op==='rotate'&&a===-Math.PI/2));
 assert.ok(ops.some(([op,x,y])=>op==='translate'&&x===b.x&&y===b.y));
 ops.length=0;
 v.projectile(g,{...b,r:2.5,vengeanceBonusProjectile:true},0,player);
 assert.ok(blades().length>basic.length);
 assert.ok(Math.abs(blades()[0][6])<Math.abs(basic[0][6]));
 ops.length=0;
 v.projectile(g,b,0,p);
 const surge=blades();
 assert.ok(surge.length>basic.length);
 ops.length=0;
 assert.equal(fx.projectile(g,p,'vengeance',b,{x:2,y:5}),true);
 assert.deepEqual(blades(),surge);
 assert.ok(ops.some(([op])=>op==='lineTo'));
 assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
});

test('Crimson displays live Bleed stacks and only arcs out to actual cleave contacts',()=>{
 const {g,ops,v}=combatFixture();
 const e={x:87,y:19,r:14,hp:70,bleedTick:.35,bleedDuration:2.3};
 for(let stacks=0;stacks<=3;stacks++){
  ops.length=0;
  drawBleed(g,Object.freeze({...e,bleedStacks:stacks}),v);
  assert.equal(ops.filter(([op])=>op==='translate').length,stacks);
 }
 ops.length=0;
 drawBleed(g,{...e,bleedStacks:3,bleedDuration:0},v);
 drawBleed(g,{...e,bleedStacks:3,hp:0},v);
 assert.equal(ops.length,0);
 const impact={x:22,y:33,radius:27,angle:.5,life:.14,max:.3};
 drawCrimsonImpact(g,impact,v);
 const count=ops.length;
 ops.length=0;
 drawCrimsonImpact(g,{...impact,cleaves:[{dx:30,dy:40}]},v);
 assert.ok(ops.length>count);
 assert.ok(ops.some(([op,,,x,y])=>op==='quadraticCurveTo'&&x===50&&y===0));
});

test('Crimson guard follows both shield pools, 12s Surge and 14s Rampage with one pulse per regen tick',()=>{
 const {g,v,ops}=combatFixture();
 function paint(overrides){
  ops.length=0;
  drawBloodGuard(g,Object.freeze({hp:64,maxHp:100,...overrides}),v,21);
  return ops.slice();
 }
 const arcs=rows=>rows.filter(([op])=>op==='arc');
 const shield=arcs(paint({vengeanceShieldHp:25,vengeanceHealingShield:50}));
 assert.deepEqual(shield,arcs(paint({vengeanceShieldHp:75})));
 assert.equal(shield[2][4],0); // exactly half of the 150% cap
 assert.equal(arcs(paint({})).length,0);
 const surge=t=>paint({bloodlettingTimer:t}).find(([op])=>op==='bezierCurveTo');
 assert.ok(surge(12)[6]>surge(9)[6]&&surge(9)[6]>surge(3)[6]);
 assert.equal(surge(0),undefined);
 const rampage={vengeanceUltTimer:7,vengeanceShieldRegenTimer:1};
 const pulse=arcs(paint(rampage));
 assert.equal(pulse[1][5],0); // seven seconds remaining, halfway around the rim
 assert.ok(pulse.length>arcs(paint({...rampage,vengeanceShieldRegenTimer:.1})).length);
 assert.equal(arcs(paint({...rampage,vengeanceUltTimer:0})).length,0);
 v.advance(.12,player,true);
 const steady=paint({...rampage,bloodlettingTimer:8});
 v.advance(.25,player,true);
 assert.deepEqual(steady,paint({...rampage,bloodlettingTimer:8,vengeanceShieldRegenTimer:.5}));
});

test('Crimson wings open and fold on both casts, with steady reduced-motion feathers',()=>{
 const {g,v,ops}=combatFixture();
 const sprites=buildAbilitySprites(cores,{});
 const pilot=Object.freeze({x:420,y:320,hp:60,maxHp:100});
 function feathers(ultimate,age,reduced=false){
  v.reset();
  v.cast('vengeance',pilot,ultimate);
  v.advance(age,pilot,reduced);
  ops.length=0;
  drawAbilities(g,sprites,'vengeance',pilot,v);
  const curves=ops.filter(([op])=>op==='bezierCurveTo');
  assert.ok(curves.length>0);
  assert.ok(curves.every(row=>row.slice(1).every(Number.isFinite)));
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  return curves;
 }
 const lift=curves=>Math.max(...curves.map(row=>-row[6]));
 const spread=lift(feathers(false,.37));
 assert.ok(spread>lift(feathers(false,.06)));
 assert.ok(spread>lift(feathers(false,.65)));
 assert.ok(lift(feathers(true,.02))>lift(feathers(true,.45)));
 for(const ultimate of [false,true]){
  assert.deepEqual(feathers(ultimate,.06,true),feathers(ultimate,.55,true));
 }
});

test('Crimson charge scales with missing HP and a new Surge remains visible during Q release',()=>{
 const {g,v,ops}=combatFixture();
 const sprites=buildAbilitySprites(cores,{});
 function paint(hp,cinematic){
  ops.length=0;
  drawAbilities(g,sprites,'vengeance',{...player,hp,maxHp:100},v,cinematic);
  return ops.slice();
 }
 const size=hp=>paint(hp,{timer:.5,duration:1.7}).find(([op])=>op==='arc')[3];
 assert.ok(size(15)>size(100));
 v.cast('vengeance',player,true);
 v.advance(.4,player,false);
 const release=paint(70);
 v.cast('vengeance',player);
 v.advance(.15,player,false);
 assert.ok(paint(49).length>release.length);
 v.advance(1.3,player,false);
 assert.ok(!paint(49).some(([op])=>op==='drawImage'||op==='arc'));
});

test('Prism casts draw the correct miniature strip at each living ally and drop expired or invalid allies',()=>{
 const {g,ops,v}=combatFixture();
 const ids=['frost','ember','flash','nature'];
 const art=new Map(ids.map(id=>[id,{mini:{id,height:24,width:768}}]));
 const allies=[...ids,'nova','frost'].map((coreId,i)=>Object.freeze({
  coreId,x:18*i,y:32+i,lifeTimer:i===5?0:9
 }));
 function paint(){
  ops.length=0;
  drawPrismAllies(g,allies,player,art,v);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  const frames=ops.filter(([op])=>op==='drawImage');
  assert.deepEqual(frames.map(([,sheet])=>sheet.id),ids);
  for(const [i,frame] of frames.entries()){
   assert.equal(frame[1],art.get(ids[i]).mini);
   assert.equal(frame[2],24*coreSpriteFrame(frame[1],v.time,v.reduced));
   assert.deepEqual(frame.slice(3),[0,24,24,-12,-12,24,24]);
   assert.ok(ops.some(([op,x,y])=>op==='translate'&&x===allies[i].x&&y===allies[i].y));
  }
  return frames[0][2];
 }
 const first=paint();
 v.advance(.2,player,false);
 assert.notEqual(paint(),first);
 v.advance(.2,player,true);
 assert.equal(paint(),0);
 ops.length=0;
 drawPrismAllies(g,allies,player,null,v);
 assert.ok(ops.some(([op])=>op==='fillRect'));
 assert.ok(!ops.some(([op])=>op==='drawImage'||op==='arc'));
});

test('Prism cubes have distinct elemental trails and extra facets only while empowered',()=>{
 const {g,ops,v}=combatFixture();
 const trails=new Set();
 for(const name of ['FIRE','FROST','LIGHTNING','NATURE']){
  const b=Object.freeze({type:'prism',prismElement:name,x:80,y:127,vx:-220,vy:80,r:4.5});
  function paint(duration){
   ops.length=0;
   assert.ok(v.projectile(g,b,.1,{elementalEmpowerTimer:duration}));
   assert.ok(ops.some(([op,x,y])=>op==='translate'&&x===80&&y===127));
   assert.ok(ops.flat().every(x=>typeof x!=='number'||Number.isFinite(x)));
   return ops.slice();
  }
  v.advance(.1,player,false);
  const baseline=paint(0);
  trails.add(JSON.stringify(baseline.map(([op])=>op)));
  assert.ok(paint(10).length>baseline.length);
  v.advance(.1,player,true);
  const still=paint(9);
  v.advance(.7,player,true);
  assert.deepEqual(paint(9),still);
 }
 assert.equal(trails.size,4);
});

test('Prism E follows its saved buff timer and Q keeps its range while moving',()=>{
 const {g,v,ops}=combatFixture();
 const sprites=buildAbilitySprites(cores,{});
 drawAbilities(g,sprites,'elemental',{...player,elementalEmpowerTimer:6},v);
 assert.equal(ops.filter(([op])=>op==='arc').length,8);
 ops.length=0;
 drawAbilities(g,sprites,'elemental',player,v);
 assert.ok(!ops.some(([op])=>op==='arc'));
 v.cast('elemental',player,true,371);
 v.advance(.88,player,false);
 ops.length=0;
 drawAbilities(g,sprites,'elemental',{x:33,y:81},v);
 assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',33,81]);
 assert.ok(ops.some(([op,,,r])=>op==='arc'&&r===371));
});

test('Crimson lights the rim of both skills and the live guard with a reusable hollow glow',()=>{
 const {g,v,ops}=combatFixture();
 const sprites=buildAbilitySprites(cores,{}),halo={};
 v.glows=new Map([['bloodHalo',halo]]);
 const pilot={...player,hp:60,maxHp:90,bloodlettingTimer:10,vengeanceShieldHp:30};
 const hasHalo=()=>ops.some(([op,image])=>op==='drawImage'&&image===halo);
 v.cast('vengeance',pilot);
 v.advance(.22,pilot,false);
 drawAbilities(g,sprites,'vengeance',pilot,v);
 assert.ok(hasHalo());
 ops.length=0;
 v.advance(1,pilot,false);
 drawAbilities(g,sprites,'vengeance',pilot,v,{timer:1,duration:1.7});
 assert.ok(hasHalo());
 ops.length=0;
 drawBloodGuard(g,pilot,v,22);
 assert.ok(hasHalo());
});

test('manual play shows a crosshair only inside active combat',()=>{
 assert.equal(arenaCursor('playing',false,true),'crosshair');
 assert.equal(arenaCursor('portal',true,true),'pointer');
 assert.equal(arenaCursor('paused',false,true),'auto');
});

test('impact recoil, hull flash and debris use independent lifetimes and honor reduced motion',()=>{
 const {v,g,ops}=combatFixture();
 const enemy=Object.freeze({x:12,y:10,r:8});
 const flashes=[];
 const render=(e,flash)=>{assert.equal(e,enemy);flashes.push(flash);};
 g.globalAlpha=1;
 v.contact(enemy,player,false,'#ffbe83');
 v.drawContact(g,enemy,render);
 assert.ok(ops.some(([op,x])=>op==='translate'&&x===3));
 assert.ok(ops.some(([op,x,y])=>op==='scale'&&x<1&&y>1));
 assert.ok(flashes[0]>.5);
 ops.length=0;
 v.advance(.15,player,false);
 v.drawContact(g,enemy,render);
 assert.equal(flashes[1],0);
 assert.deepEqual(ops,[]);
 v.drawSparks(g);
 assert.ok(ops.some(([op])=>op==='arc'));
 assert.ok(ops.filter(([op])=>op==='fillRect').length>=5);
 ops.length=0;
 v.advance(.01,player,true);
 v.contact(enemy,player,true,'#ffbe83');
 v.drawContact(g,enemy,render);
 v.drawSparks(g);
 assert.equal(flashes[2],0);
 assert.deepEqual(ops,[]);
 v.advance(.1,player,false);
 assert.equal(v.sparkCount,0);
});


test('clear and pan affect the hit debris pool even after enemies are removed',()=>{
 const {v}=combatFixture();
 for(let i=0;i<100;i++)v.contact({x:20,y:30,r:10},player,true,'#aaaccc',0);
 assert.equal(v.sparkCount,maxImpacts);
 const spark=v.sparks[0],x=spark.x;
 panGroup(v.sparks,5,7,v.sparkCount);
 assert.equal(spark.x,x-5);
 assert.equal(spark.y,23);
 v.reset();
 assert.equal(v.sparkCount,0);
});

test('Aether uses the core filmstrip for stasis, moving wells, Black Sun and implosion',()=>{
 const lens={width:128*32,height:128},atlas={};
 const sprites=buildAbilitySprites(cores,atlas,lens);
 const {g,v,ops}=combatFixture();
 g.globalAlpha=1;
 const field={type:'aetherStasis',x:81,y:50,radius:150,max:10,life:7,phase:'stasis',vx:.8,vy:.6};
 function paint(reduced=false){
  ops.length=0;
  v.advance(.11,player,reduced);
  drawAbilities(g,sprites,'nova',player,v,null,[field]);
  const images=ops.filter(([op])=>op==='drawImage');
  assert.ok(images.every(([,image])=>image!==atlas));
  assert.ok(ops.flat().every(value=>typeof value!=='number'||Number.isFinite(value)));
  return images.find(([,image])=>image===lens);
 }
 const start=paint();
 assert.notEqual(start[2],paint()[2]);
 field.phase='moving';
 assert.ok(paint().at(-1)>start.at(-1));
 assert.ok(ops.some(([op,angle])=>op==='rotate'&&angle===Math.atan2(.6,.8)));
 Object.assign(field,{type:'aetherBlackSun',phase:null,capturedEnemies:new Set()});
 const sun=paint();
 // The foreground shadow must sample the same frame as the disk behind it.
 assert.equal(sun[2],128*coreSpriteFrame(lens,v.time*1.2));
 function checkFace(frame){
  ops.length=0;
  drawSunFace(g,sprites.get('nova'),field,v,player);
  assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',player.x,player.y]);
  assert.deepEqual(ops.find(([op])=>op==='drawImage'),frame);
  const clipRadius=ops.find(([op])=>op==='arc')[3];
  const shadow=frame.at(-1)*aetherShadowRadius/lens.height;
  assert.ok(clipRadius>=shadow&&clipRadius<=shadow+2.01);
 }
 checkFace(sun);
 field.capturedEnemies.add('enemy');
 const larger=paint();
 assert.ok(larger.at(-1)>sun.at(-1));
 checkFace(larger);
 assert.deepEqual(paint(true),paint(true));
 Object.assign(field,{type:'aetherCollapse',ultimate:true,life:.77,max:.78});
 const initial=paint();
 field.life=.69;
 assert.ok(paint().at(-1)<initial.at(-1));
 field.life=0;
 assert.equal(paint(),undefined);
});

test('reduced motion freezes the four poses on cores with crests',()=>{
 for(const {id} of cores){
  if(id==='nova')continue;
  const {g,ops}=combatFixture(true);
  const canvas={width:128,height:128,getContext:()=>g};
  const media={art:new Map([[id,{preview:{width:2048,height:128}}]])};
  const poses=new Set();
  const pose=(tier,time)=>{
   ops.length=0;
   paintEvolution(canvas,media,id,tier,time,true);
   assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
   // Ignore the sprite and its scale. A larger body alone is not a new crest.
   return JSON.stringify(ops.filter(([op])=>['moveTo','lineTo','quadraticCurveTo','arc'].includes(op)));
  };
  assert.equal(pose(0,0),'[]');
  for(let tier=1;tier<=4;tier++){
   const still=pose(tier,0);
   assert.notEqual(still,'[]',id);
   assert.equal(pose(tier,1.4),still,id);
   poses.add(still);
  }
  assert.equal(poses.size,4,id);
 }
});

test('Aether only grows in size and keeps the base frame at every milestone',()=>{
 const {g,ops}=combatFixture();
 const portrait={width:128,height:128,getContext:()=>g,style:{}};
 const card={width:224,height:224,getContext:()=>g};
 const preview={width:128*32,height:128};
 const art=new Map([['nova',{preview,portrait}]]);
 const media={art,evolved:art};
 for(const tier of [0,1,2,3,4,0]){
  const scale=1+tier/10;
  assert.equal(aetherScale(tier),scale);
  for(const reduced of [false,true]){
   for(const canvas of [portrait,card]){
    ops.length=0;
    paintEvolution(canvas,media,'nova',tier,.5,reduced);
    assert.deepEqual(ops.map(([op])=>op),['clearRect','save','translate','drawImage','restore']);
    const [,sheet,x,y,w,h,dx,dy,dw,dh]=ops[3];
    assert.equal(sheet,preview);
    assert.deepEqual([x,y,w,h],[reduced?0:12*128,0,128,128]);
    assert.deepEqual([dx,dy,dh],[-dw/2,-dw/2,dw]);
    if(canvas===portrait){
     assert.equal(dw,128);
     assert.equal(Number(canvas.style.scale),scale);
    }else{
     assert.ok(Math.abs(dw-160*scale)<1e-6);
     assert.ok(dw<=card.width);
    }
   }
  }
 }
});

test('combat uses the native core strip above the small sprite size, including on dense displays',()=>{
 const art={body,preview:{height:128}};
 assert.equal(combatStrip(undefined,80),null);
 assert.equal(combatStrip(art,38),body);
 assert.equal(combatStrip(art,48),body);
 assert.equal(combatStrip(art,38*2),art.preview);
 assert.equal(combatStrip(art,60),art.preview);
});

test('every core filters fine details during motion and reduction at every tier',()=>{
 const v=new CombatVisuals(null);
 const log=[];
 const g=new Proxy({
  drawImage(image){log.push([image,this.imageSmoothingEnabled]);}
 },{get:(obj,k)=>obj[k]??(()=>{})});
 const canvas={width:128,height:128,getContext:()=>g};
 for(const core of cores){
  const base={preview:{height:128}},advanced=core.id==='nova'?base:{preview:{height:128}};
  const media={art:new Map([[core.id,base]]),evolved:new Map([[core.id,advanced]])};
  for(let tier=0;tier<=4;tier++){
   for(const width of [128,224]){
    canvas.width=canvas.height=width;
    paintEvolution(canvas,media,core.id,tier,1,false);
    const smaller=width===128&&(core.id==='nova'?tier<4:tier>0);
    assert.deepEqual(log.pop(),[(tier>=3?advanced:base).preview,smaller]);
   }
  }
  for(const strip of [body,advanced.preview]){
   g.imageSmoothingEnabled=false;
   v.drawBody(g,strip,core,14,false);
   assert.deepEqual(log.pop(),[strip,true]);
  }
 }
});

test('Ember follows the pilot during Ring of Fire and Solar Flare',()=>{
 const flame={width:2048,height:128},atlas={};
 const sprites=buildAbilitySprites(cores,atlas,null,flame);
 const {v,g,ops}=combatFixture();
 const p={x:220,y:165,skillActive:3,skillRingTick:.48,skillLevel:1,emberSkillRelic:2};
 const paint=cinematic=>{
  ops.length=0;
  drawAbilities(g,sprites,'ember',p,v,cinematic,[],960,540);
  const frames=ops.filter(([op])=>op==='drawImage');
  for(const [,image,x,y,w,h,...args] of frames){
   assert.equal(image,flame);
   assert.ok(x%128===0&&x>=0&&x+128<=flame.width);
   assert.deepEqual([y,w,h],[0,128,128]);
   assert.ok(args.every(Number.isFinite));
  }
  return frames;
 };
 v.cast('ember',p);
 v.advance(1,p,false);
 const pulse=paint();
 assert.ok(pulse.length>0);
 assert.ok(ops.some(([op,,,r])=>op==='arc'&&r===121));
 p.skillRingTick=.05;
 assert.notDeepEqual(paint(),pulse);
 p.skillActive=0;
 assert.equal(paint().length,0);
 assert.ok(paint({timer:.6,duration:1.7}).length>0);
 v.cast('ember',p,true,392);
 p.x+=70;p.y-=20;
 v.advance(.82,p,false);
 assert.ok(paint().length>0);
 assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',290,145]);
 assert.ok(ops.some(([op,,,r])=>op==='arc'&&r===392));
 v.advance(.09,p,true);
 assert.equal(paint().length,0);
 assert.ok(ops.some(([op,,,r])=>op==='arc'&&r===392));
 v.advance(.4,p,false);
 assert.equal(paint().length,0);
 assert.ok(!ops.some(([op])=>op==='arc'));
});

test('the Ember fire rings cycle smoothly at every scale and freeze with reduced motion',()=>{
 for(const size of [24,48,128]){
  const gem={width:size*32,height:size};
  for(let i=0;i<32;i++){
   const time=(i+.5)/24;
   assert.equal(coreSpriteFrame(gem,time,false),i);
   assert.equal(coreSpriteFrame(gem,time,true),0);
  }
  assert.equal(coreSpriteFrame(gem,32/24,false),0);
  assert.equal(coreSpriteFrame({width:size*16,height:size},.5,false),8);
 }
});

test('core lights and weapon reactions have distinct time-driven silhouettes',()=>{
 for(const draw of [
  (g,id,t)=>drawCoreLight(g,id,17,t,.6,.38),
  (g,id,t)=>drawReaction(g,id,32,t,3)
 ]){
  const render=(id,t)=>{
   const {g,ops}=combatFixture();
   g.globalAlpha=1;
   draw(g,id,t);
   assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
   assert.ok(ops.flat().every(n=>typeof n!=='number'||Number.isFinite(n)));
   return JSON.stringify(ops);
  };
  const shapes=new Set();
  for(const {id} of cores){
   const a=render(id,.14);
   assert.equal(a,render(id,.14));
   assert.notEqual(a,render(id,.44));
   shapes.add(a);
  }
  assert.equal(shapes.size,cores.length);
 }
});

test('signature orbit lights up only on contact and resets with the run',()=>{
 for(const {signatureCoreId:id,passive} of voidWeapons.filter(w=>w.signatureCoreId)){
  const {fx,g,v,ops}=combatFixture();
  const p={...player,voidWeaponPassive:passive.effectId};
  const paint=()=>{
   ops.length=0;
   fx.orbit(g,p,id,()=>true);
   return ops.filter(([k])=>k==='fillRect').length;
  };
  const idle=paint();
  fx.emit(id,{x:40,y:40},32,player,.12);
  assert.equal(paint(),idle);
  fx.advance(.29);
  assert.ok(paint()>idle,id);
  fx.advance(.32);
  assert.equal(paint(),idle);
  fx.reset();
  assert.equal(paint(),idle);
  v.reduced=true;
  const still=paint();
  fx.emit(id,{x:40,y:40},32);
  assert.equal(paint(),still);
 }
});

test('Frost keeps its crown upright at rest and its ward follows the shield holder',()=>{
 const {g,v,ops}=combatFixture();
 const core=cores.find(c=>c.id==='frost');
 for(const t of [0,.4,2,31]){
  ops.length=0;
  v.advance(t,player,false);
  v.drawBody(g,body,core,18,false);
  assert.ok(Math.abs(ops.filter(([op])=>op==='rotate').at(-1)[1])<.1);
 }
 const ward=Object.freeze({x:0,y:0,life:4,max:8,radius:36});
 ops.length=0;
 drawFrostWard(g,ward,player,v);
 assert.equal(ops.length,0);
 const holder=Object.freeze({x:120,y:230,frostEmergencyShield:1});
 drawFrostWard(g,ward,holder,v);
 assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',120,230]);
 assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
});

test('Snowstorm follows the pilot through release while the freeze stays on its impact',()=>{
 const sprites=buildAbilitySprites(cores,{});
 const moved=Object.freeze({x:84,y:56});
 const shatter=Object.freeze({type:'frostShatter',life:.62,max:.9,radius:365,x:14,y:36});
 for(const reduced of [false,true]){
  const {g,v,ops}=combatFixture(reduced);
  g.globalAlpha=1;
  const charge=timer=>{
   ops.length=0;
   drawAbilities(g,sprites,'frost',moved,v,{timer,duration:1.7},[],360,640);
   assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',84,56]);
   assert.ok(ops.every(([, ...args])=>args.every(n=>typeof n!=='number'||Number.isFinite(n))));
   return ops.filter(([op])=>op==='ellipse');
  };
  const early=charge(1.45),late=charge(.48);
  if(reduced)assert.deepEqual([early,late],[[],[]]);
  else assert.notDeepEqual(early,late);
  ops.length=0;
  drawAbilities(g,sprites,'frost',moved,v,null,[shatter]);
  assert.deepEqual(ops.filter(([op])=>op==='translate')[1],['translate',-70,-20]);
  v.cast('frost',player,true,370);
  v.advance(.34,moved,reduced);
  ops.length=0;
  drawAbilities(g,sprites,'frost',moved,v);
  assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',84,56]);
 }
});

test('Frost keeps a relic-scaled boundary and one frozen timer on each hull',()=>{
 const p=Object.freeze({skillLevel:3,frostSkillRelic:2,frostFieldTick:.32});
 assert.equal(frostRadius(p),138);
 const {g,v,ops}=combatFixture();
 g.globalAlpha=1;
 drawIceField(g,p,v);
 const arcs=ops.filter(([op])=>op==='arc');
 assert.equal(arcs.length,6);
 assert.ok(arcs.every(([,x,y,r])=>x===0&&y===0&&r===138));
 for(const frozen of [0,1.76]){
  ops.length=0;
  const enemy=Object.freeze({x:173,y:110,r:10,frostStacks:3,frozen});
  drawIceStatus(g,enemy,v);
  assert.deepEqual(ops.find(([k])=>k==='translate'),['translate',173,110]);
  const labels=ops.filter(([k])=>k==='fillText');
  assert.equal(labels.length,1);
  assert.equal(labels[0][1],frozen?'FROZEN 1.8s':'CHILL 3/5');
  assert.ok(!ops.some(([k])=>k==='strokeRect'));
 }
});

test('reduced motion drops animated dash wakes, extra ice shards and changing field glints',()=>{
 const trace=Object.freeze({life:.12,max:.26,x:30,y:80,dx:0,dy:-1,phase:1});
 const burst=Object.freeze({type:'frostEmpoweredBurst',x:60,y:90,life:.14,max:.32,radius:34});
 for(const {id} of cores){
  const paint=(t,reduced)=>{
   const {g,v,ops}=combatFixture(reduced);
   v.advance(t,player,reduced);
   g.globalAlpha=1;
   drawDash(g,id,trace,v);
   drawIceField(g,player,v);
   drawIceBurst(g,burst,v);
   return ops;
  };
  assert.deepEqual(paint(.1,true),paint(.37,true));
  assert.notDeepEqual(paint(.1,false),paint(.37,false));
  assert.ok(paint(.1,false).length>paint(.1,true).length);
 }
});

test('beam detail is bounded over large sectors and vanishes for coincident endpoints',()=>{
 for(const id of ['nature','flash','nova','remielle']){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  drawConduit(g,id,0,0,0,0,1,0);
  assert.deepEqual(ops,[]);
  drawConduit(g,id,100,90,-50000,35000,.54,.7);
  assert.ok(ops.length>5&&ops.length<200);
  assert.equal(ops.at(-1)[0],'restore');
 }
});

test('Aether draws the stored firing path, leaves a closing gate, and freezes its reduced pose',()=>{
 const sheet={},beam={x1:75,y1:107,x2:635,y2:527,max:.52};
 function draw(life,reduced=false){
  const {g,ops}=combatFixture(reduced);
  g.globalAlpha=1;
  drawPortalBeam(g,sheet,{...beam,life},reduced);
  assert.ok(ops.flat().every(x=>typeof x!=='number'||Number.isFinite(x)));
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  return ops;
 }
 const first=draw(.5);
 assert.deepEqual(first.find(([op])=>op==='translate'),['translate',75,107]);
 assert.equal(first.find(([op])=>op==='rotate')[1],Math.atan2(420,560));
 assert.ok(first.some(([op,x,y,w])=>op==='fillRect'&&x===0&&w===700));
 const gate=draw(.16);
 assert.ok(gate.some(([op,image])=>op==='drawImage'&&image===sheet));
 assert.ok(!gate.some(([op,x,y,w])=>op==='fillRect'&&w===700));
 assert.notDeepEqual(first,draw(.44));
 assert.deepEqual(draw(.5,true),draw(.39,true));
 assert.deepEqual(draw(.16,true),[]);
});

test('Only Event Horizon uses portal sprites in Aether fields',()=>{
 const lens={height:128,width:4096},rifts={};
 const sprites=new Map([['nova',{lens,rifts}]]);
 const field={x:70,y:81,radius:155,max:10,life:7,vx:1,vy:0};
 const images=(type,phase,reduced=false)=>{
  const {g,ops,v}=combatFixture(reduced);
  g.globalAlpha=1;
  drawAbilities(g,sprites,'nova',player,v,null,[{...field,type,phase,weaponEnhanced:type==='aetherWell'}]);
  assert.ok(ops.flat().every(x=>typeof x!=='number'||Number.isFinite(x)));
  return ops.filter(([op])=>op==='drawImage').map(([,image])=>image);
 };
 const portals=img=>img===rifts;
 assert.equal(images('aetherStasis','stasis').filter(portals).length,4);
 assert.equal(images('aetherStasis','moving').filter(portals).length,2);
 assert.equal(images('aetherStasis','moving',true).filter(portals).length,0);
 for(const reduced of [false,true]){
  assert.deepEqual(images('aetherBlackSun',null,reduced),[lens]);
  assert.deepEqual(images('aetherWell',null,reduced),[lens]);
  const {g,ops,v}=combatFixture(reduced);
  g.globalAlpha=1;
  drawAbilities(g,sprites,'nova',player,v,{timer:.8,duration:1.7},[],960,540);
  assert.ok(!ops.some(([op,img])=>op==='drawImage'&&img===rifts));
  assert.ok(!ops.some(([op])=>op==='quadraticCurveTo'));
 }
});

test('Eventide sends a pulse inward and Black Sun draws loose matter without links',()=>{
 const lens={height:128,width:4096},sprites=new Map([['nova',{lens,rifts:{}}]]);
 function paint(type,life,reduced=false){
  const {g,ops,v}=combatFixture(reduced);
  g.globalAlpha=1;
  v.advance(3-life,player,reduced);
  const field={type,x:player.x,y:player.y,max:3,life,radius:180,weaponEnhanced:type==='aetherWell'};
  drawAbilities(g,sprites,'nova',player,v,null,[field]);
  assert.ok(!ops.some(([op])=>op==='quadraticCurveTo'));
  return ops;
 }
 const radius=life=>paint('aetherWell',life).find(([op])=>op==='arc')[3];
 assert.ok(radius(2.9)>radius(2.6)&&radius(2.6)>radius(2.2));
 assert.ok(radius(1.9)>radius(2.2),'the next wave starts outside');
 assert.ok(!paint('aetherWell',2.6,true).some(([op])=>op==='arc'));
 const matter=life=>paint('aetherBlackSun',life).filter(([op])=>op==='fillRect');
 assert.ok(matter(2.9).length>100);
 assert.notDeepEqual(matter(2.9),matter(2.6));
});

test('Aether caches both sizes of Rend labels and reuses them across a wave',()=>{
 const labels=[],copies=[];
 const ink={save(){},restore(){},scale(){},fillText(text){labels.push(text);}};
 const sheet={getContext:()=>ink};
 const render=createRendLabels({createElement:()=>sheet});
 const g={drawImage(...args){copies.push(args);}};
 const p={x:100,y:200,r:10};
 render(g,p);
 assert.equal(labels.length,0);
 assert.equal(copies.length,0);
 for(let frame=0;frame<5;frame++){
  for(let rank=1;rank<=10;rank++){
   p.aetherRendStacks=rank;
   render(g,p);render(g,p,true);
  }
 }
 assert.equal(labels.length,20);
 assert.equal(new Set(labels).size,10);
 assert.equal(copies.length,100);
 assert.equal(new Set(copies.map(([,x,y])=>x+','+y)).size,20);
 assert.ok(copies.every(([image,...coords])=>image===sheet&&coords.every(Number.isFinite)));
});

test('Sanguine Rampage opens toward the arena and holds a still emblem in reduced motion',()=>{
 const {g,v,ops}=combatFixture();
 const sprites=buildAbilitySprites(cores,{});
 function paint(y,timer){
  ops.length=0;
  const pilot=Object.freeze({x:420,y,hp:55,maxHp:100});
  drawAbilities(g,sprites,'vengeance',pilot,v,{timer,duration:1.7},[],840,540);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  assert.ok(ops.flat().every(x=>typeof x!=='number'||Number.isFinite(x)));
  return ops.slice();
 }
 const direction=rows=>rows.find(([op,x,y])=>op==='translate'&&x===0&&Math.abs(y)>80)[2];
 const overhead=paint(320,.4);
 assert.ok(direction(overhead)<0);
 assert.ok(direction(paint(24,.4))>0);
 assert.notDeepEqual(overhead,paint(320,1.4));
 v.advance(.01,player,true);
 assert.deepEqual(paint(320,.4),paint(320,1.4));
 assert.ok(paint(24,.4).some(([op,x,y])=>op==='translate'&&x===0&&y>0));
});

test('Sanguine Host blades sit at their strike origins and keep still with reduced motion',()=>{
 const {g,ops}=combatFixture();
 const f=Object.freeze({type:'bloodHost',life:3.8,count:6});
 drawBloodHost(g,f,false);
 const angles=ops.filter(([op])=>op==='rotate').map(([,a])=>a);
 assert.equal(angles.length,f.count);
 for(let i=0;i<f.count;i++)assert.equal(angles[i],f.life*2+i*2*Math.PI/f.count);
 assert.equal(ops.filter(([op,x,y])=>op==='translate'&&x===64&&y===0).length,6);
 ops.length=0;
 drawBloodHost(g,f,true);
 const still=ops.slice();
 ops.length=0;
 drawBloodHost(g,{...f,life:2.1},true);
 assert.deepEqual(ops,still);
});

test('Blood Dividend splits its trail on connected hits without needing the visible satellite',()=>{
 const {g,ops,v,fx}=combatFixture();
 const p=Object.freeze({hp:60,maxHp:100,voidWeaponPassive:'blood-dividend'});
 const b={x:50,y:10,vx:200,vy:0,r:13,type:'crimson',vengeanceBlade:true};
 assert.equal(fx.projectile(g,{},'vengeance',b,{x:0,y:0}),false);
 fx.projectile(g,p,'vengeance',b,{x:0,y:0});
 ops.length=0;v.advance(.08,player,false);b.x+=16;
 fx.projectile(g,p,'vengeance',b,{x:0,y:0});
 const ys=ops.filter(([op,x])=>op==='lineTo'&&x===50).map(([,x,y])=>y);
 assert.ok(ys.some(y=>y>10)&&ys.some(y=>y<10));
 const target=Object.freeze({x:66,y:10});
 assert.equal(fx.hit(p,'vengeance',target,'CRIMSON REAVER'),true);
 assert.equal(fx.hit(p,'vengeance',target,'CRIMSON REAVER'),true);
 assert.equal(fx.count,1);
 ops.length=0;fx.advance(.12);fx.draw(g);
 assert.equal(ops.filter(([op])=>op==='drawImage').length,8);
 assert.ok(ops.some(([op])=>op==='quadraticCurveTo'));
});

test('Corvus rifts stay upright on all headings and close without moving the origin',()=>{
 function trace(dx,dy,life,reduced=false,time=.1){
  const {g,v,ops}=combatFixture(reduced);
  g.globalAlpha=1;
  v.advance(time,player,reduced);
  drawDash(g,'corvus',Object.freeze({x:100,y:242,life,max:.72,dx,dy,phase:1}),v);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  if(life>0)assert.deepEqual(ops[1],['translate',100,242]);
  return ops;
 }
 const right=trace(1,0,.5);
 assert.deepEqual(right,trace(0,-1,.5));
 assert.deepEqual(right,trace(.6,.8,.5));
 assert.ok(right.some(([op,x,y])=>op==='moveTo'&&x===0&&y<-70));
 assert.ok(!trace(1,0,.03).some(([op,x,y])=>op==='moveTo'&&x===0&&y<-70));
 const still=trace(0,1,.5,true);
 assert.deepEqual(still,trace(1,0,.4,true,.6));
 assert.ok(still.length<right.length);
 assert.equal(trace(0,-1,0).length,0);
});

test('Reaping Crescent sweeps an open slash in either direction, with a still reduced-motion pose',()=>{
 for(const sign of [1,-1])for(const radius of [200,280])for(const reduced of [false,true]){
  const f={type:'reapingArc',kind:'primary',x:414,y:300,radius,edge:160,angle:.31,sign,half:Math.PI,max:.32};
  const trace=(u,third=false)=>{
   const {g,ops}=combatFixture();
   g.globalAlpha=1;
   drawCorvusEffect(g,{...f,third,life:f.max*(1-u)},reduced);
   assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
   const arcs=ops.filter(([op])=>op==='arc');
   assert.equal(arcs[0][3],radius);
   for(const arc of arcs){
    const span=(arc[5]-arc[4])*sign;
    assert.ok(span>0&&span<Math.PI);
    assert.equal(arc[6],sign<0);
   }
   assert.ok(!ops.some(([op])=>op==='drawImage'));
   assert.equal(arcs.some(arc=>arc[3]===160),third);
   return {angle:arcs[0][5],alpha:g.globalAlpha};
  };
  const start=trace(0),middle=trace(.42),end=trace(.85);
  if(reduced)assert.equal(start.angle,end.angle);
  else{
   assert.ok((middle.angle-start.angle)*sign>0);
   assert.ok(Math.abs(end.angle-f.angle-sign*Math.PI)<1e-8);
  }
  assert.ok(start.alpha>end.alpha);
  trace(.55,true);
 }
});

test('Featherstep keeps its collision path out of the dash artwork',()=>{
 for(const reduced of [true,false]){
  const {g,ops}=combatFixture(reduced);
  const path={type:'featherstep',x:125,y:290,tx:211,ty:290,max:1.2,radius:14};
  for(const life of [1.2,.8,.4,.01])drawCorvusEffect(g,{...path,life},reduced);
  assert.deepEqual(ops,[]);
 }
});

test('Corvus fields preserve their draw state and render finite geometry in both motion settings',()=>{
 const cases=['counterCut','crowDive','retribution','shadowField','ravenRise','greatScythe','hunterCut','shadowCrescent','corvusTrail'];
 for(const type of cases)for(const reduced of [false,true]){
  const f={type,x:160,y:210,tx:241,ty:210,radius:110,max:1,side:-1,angle:.27,target:{x:320,y:150}};
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  for(const life of [1,.8,.5,.02])drawCorvusEffect(g,{...f,life},reduced);
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length,type);
  assert.ok(ops.some(([op])=>op==='fill'||op==='stroke'||op==='fillRect'),type);
  for(const [op,...args] of ops)assert.ok(args.every(x=>typeof x==='boolean'||Number.isFinite(x)),type+' '+op);
 }
});

test('Corvus draws the siphon buff even with an empty flock and no other cast',()=>{
 const sprites=buildAbilitySprites(cores,{}),p={x:120,y:100,crows:0,siphonTime:4.5};
 for(const reduced of [true,false]){
  const {g,ops,v}=combatFixture(reduced);
  g.globalAlpha=1;
  assert.ok(abilityExtent('corvus',p,v)>44);
  drawAbilities(g,sprites,'corvus',p,v);
  assert.equal(ops.filter(([op])=>op==='arc').length,2);
  assert.equal(abilityExtent('corvus',{...p,siphonTime:0},v),0);
 }
});

test('Corvus keeps the perfect counter clock outside a full flock and stills decorative motion',()=>{
 const sprites=buildAbilitySprites(cores,{});
 const p={x:230,y:180,crows:7,path:'Raven Matriarch',orbitTime:1.4,skillActive:1.2,veilWindow:.32};
 const trace=(time,reduced)=>{
  const {g,ops,v}=combatFixture(reduced);
  g.globalAlpha=1;
  v.time=time;
  drawAbilities(g,sprites,'corvus',{...p,orbitTime:time},v);
  assert.ok(ops.some(([op,x,y,r])=>op==='arc'&&r>56));
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  return ops;
 };
 assert.deepEqual(trace(.1,true),trace(.6,true));
 assert.notDeepEqual(trace(.1,false),trace(.6,false));
});

test('the Funeral Eclipse seam follows both legs and the turnaround of the damaging crescent',()=>{
 for(const reduced of [true,false])for(const radius of [260,340])for(const u of [.1,.33,.5,.67,.9]){
  const {g,ops}=combatFixture(reduced);
  g.globalAlpha=1;
  drawCorvusEffect(g,{type:'shadowCrescent',x:151,y:87,angle:.32,radius,max:1,life:1-u},reduced);
  const positions=ops.filter(([op])=>op==='translate');
  assert.ok(Math.abs(positions[1][1]-radius*2*Math.min(u,1-u))<1e-6);
  assert.equal(positions[2][1]+positions[3][1],0);
  assert.equal(ops.some(([op,x])=>op==='scale'&&x===-1),u>.5);
 }
});

test('the counter arc crosses the shooter bearing at contact range and accepts older effects',()=>{
 for(const distance of [85,200,330,undefined]){
  const {g,ops}=combatFixture();
  const angle=1.65;
  g.globalAlpha=1;
  drawCorvusEffect(g,{type:'counterCut',x:100,y:50,angle,distance,radius:200,max:1,life:.6},false);
  const heading=ops.find(([op])=>op==='rotate')[1];
  const bend=ops.find(([op])=>op==='arc')[3];
  if(!distance)assert.ok(Number.isFinite(heading));
  else assert.ok(Math.abs(2*bend*Math.sin(angle-heading)-Math.min(distance,200))<1e-6);
 }
});

test('Brand pinions appear above each marked hull and clear on expiry',()=>{
 for(const well of [false,true])for(let count=0;count<=3;count++){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  const t={x:100,y:140,r:14,hp:90,ravenBrandStacks:count,ravenBrandTime:4};
  drawRavenBrand(g,t,well);
  assert.equal(ops.filter(([op])=>op==='fill').length,count*4);
  if(count)assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',100,well?69:101]);
  ops.length=0;
  t.ravenBrandTime=0;
  drawRavenBrand(g,t,well);
  assert.equal(ops.length,0);
 }
});

test('Nevermore crows finish their flight when the opening burst clears the arena',()=>{
 for(const reduced of [false,true]){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  drawCorvusEffect(g,{type:'crowDive',wave:1,x:30,y:80,tx:388,ty:120,target:null,side:1,max:.25,life:.09},reduced);
  assert.ok(ops.some(([op])=>op==='fill'));
  assert.ok(ops.some(([op,x])=>op==='translate'&&x>200));
  for(const [op,...args] of ops)assert.ok(args.every(x=>typeof x==='boolean'||Number.isFinite(x)),op);
 }
});

test('all nine cores have distinct dash, contact and signature art at each evolution',()=>{
 const trail=Object.freeze({x:62,y:70,dx:1,dy:0,max:.26,life:.17,phase:.6});
 function trace(id,tier,kind,reduced,time=.17){
  const {v,g,fx,ops}=combatFixture(reduced);
  v.effects=new Map([[id,{hit}]]);
  v.time=time;
  g.globalAlpha=1;
  if(kind==='dash')drawDash(g,id,trail,v,tier);
  if(kind==='hit'){
   v.hit(id,trail,false);
   v.advance(.07,player,reduced);
   v.drawHits(g,player,tier);
   assert.equal(v.count,1);
  }
  if(kind==='signature'){
   fx.emit(id,trail,30);
   fx.advance(.07);
   fx.draw(g,tier);
   assert.equal(fx.count,1);
  }
  assert.equal(ops.filter(([op])=>op==='save').length,ops.filter(([op])=>op==='restore').length);
  for(const [op,...args] of ops)assert.ok(args.every(x=>typeof x!=='number'||Number.isFinite(x)),id+' '+op);
  return JSON.stringify(ops);
 }
 for(const kind of ['dash','hit','signature']){
  for(const reduced of [true,false]){
   const shapes=new Set();
   for(const {id} of cores){
    const stages=[0,1,2,3,4].map(tier=>trace(id,tier,kind,reduced));
    assert.equal(new Set(stages).size,5,id+' '+kind);
    if(reduced)assert.equal(stages[4],trace(id,4,kind,true,.73));
    shapes.add(stages[4]);
   }
   assert.equal(shapes.size,cores.length,kind);
  }
 }
 assert.equal(trace('siren',4,'dash',false),trace('siren',0,'dash',false));
});

test('signature links wait for contact and cast bursts never double as hit fragments',()=>{
 const {fx,g,ops,v}=combatFixture();
 const target={x:156,y:32};
 g.globalAlpha=1;
 fx.emit('flash',target,28,player,.1);
 const paint=(draw,tier)=>{
  ops.length=0;g.globalAlpha=1;draw(tier);
  return JSON.stringify(ops);
 };
 const link=tier=>fx.draw(g,tier);
 fx.advance(.12);
 assert.equal(paint(link,0),paint(link,4));
 fx.advance(.07);
 assert.notEqual(paint(link,0),paint(link,4));
 fx.advance(1);
 assert.equal(paint(link,4),'[]');
 v.cast('ember',player,true);
 const burst=tier=>v.drawHits(g,player,tier);
 assert.equal(paint(burst,0),paint(burst,4));
});

test('each attack gains new geometry at all four milestones without changing the active projectile',()=>{
 const shot=Object.freeze({x:100,y:60,vx:24,vy:-18,color:'#75eafe'});
 const arc={pts:[player,{x:36,y:12},shot],life:.16,maxLife:.19};
 const vine={x:2,y:25,tx:190,ty:100};
 const scythe={type:'reapingArc',kind:'primary',angle:0,sign:-1,half:.85,radius:180,x:90,y:60,life:.19,max:.32};
 const beam={x1:10,y1:10,x2:570,y2:180,max:.4,life:.34};
 function trace(draw,tier){
  const {g,ops}=combatFixture();
  g.globalAlpha=1;
  draw(g,tier);
  return JSON.stringify(ops);
 }
 for(const {id} of cores){
  function paint(g,tier){
   if(id==='flash')finishBolt(g,arc,tier);
   else if(id==='nature')finishVine(g,vine,tier,.6);
   else if(id==='corvus')drawCorvusEffect(g,scythe,false,tier);
   else if(id==='nova')drawPortalBeam(g,{},beam,false,tier);
   else finishShot(g,id,shot,tier);
  }
  assert.equal(new Set([0,1,2,3,4].map(tier=>trace(paint,tier))).size,5,id);
 }
 const bolt=kind=>trace(g=>finishBolt(g,{...arc,kind},4));
 assert.equal(bolt('charged'),bolt(undefined));
 assert.equal(trace(g=>finishShot(g,'ember',{...shot,elementalSummon:true},4)),'[]');
 assert.equal(trace(g=>finishVine(g,{x:0,y:0,tx:0,ty:0},4,1)),'[]');
});
