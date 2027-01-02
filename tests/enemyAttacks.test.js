import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {signals} from '../src/data/signals.js';
import {worlds} from '../src/data/worlds.js';
import {specialists} from '../src/modes/patrols.js';
import {titans,campaignTitan} from '../src/modes/titans.js';
import {attackExample} from '../src/render/entities/attackPreview.js';
import {drawHostileShot,drawHostileImpact,drawPatrolAttack} from '../src/render/entities/hostileArt.js';

function field(){
 const env={titans,campaignTitan,specialists,worlds,signals};
 for(const name of ['campaign/spawning','loop/singularity','ui/codex'])runInNewContext(runtimeFile(name),env);
 return env;
}

test('the Field Guide covers the campaign roster and plays every locked boss volley from its real origins',()=>{
 const env=field(),{bosses}=env.fieldRoster();
 for(const w of worlds){
  for(const room of [5,10,15]){
   const name=env.campaignBossName(room,w.id);
   assert.ok(bosses.some(e=>e.name===name),name);
  }
  assert.ok(bosses.some(e=>e.name.toUpperCase()===w.boss),w.boss);
 }
 for(const item of bosses){
  assert.ok(item.preview);
  const original=JSON.stringify(item);
  for(const second of [false,true]){
   const {e,shots,step,duration}=attackExample(item,env,second);
   let lock,jet=false;
   for(let i=0;i<duration*60;i++){
    const old=shots.length;
    step(1/60);
    lock??=e.salvo;
    if(e.jet&&e.jet.age>=e.jet.warning)jet=true;
    if(item.sun)continue;
    for(let j=old;j<shots.length;j++){
     const b=shots[j],i=j%lock.angles.length,a=lock.angles[i];
     const m=lock.mounts?.[i]||{x:Math.cos(a)*e.r,y:Math.sin(a)*e.r};
     assert.ok(Math.hypot(b.x-e.x-m.x,b.y-e.y-m.y)<1e-6);
     assert.ok(Math.abs(b.vx*Math.sin(a)-b.vy*Math.cos(a))<1e-6);
     assert.equal(b.titan||b.attack,item.well?'well':e.pattern);
     if(item.pale)assert.equal(b.pale,true);
    }
   }
   assert.ok(shots.length>0,item.name);
   if(item.sun){
    assert.ok(jet);
    assert.ok(shots.every(b=>b.attack==='sun'));
   }else{
    assert.equal(shots.length,lock.angles.length*(lock.bursts||1));
    if(item.titan){
     const sockets=new Set(lock.mounts.map(m=>m.x+','+m.y));
     assert.equal(shots.filter(b=>b.launchLife).length,sockets.size*lock.bursts);
    }
   }
  }
  assert.equal(JSON.stringify(item),original);
 }
});

test('patrol demonstrations stay in the frame and show only the attacks each role can make',()=>{
 const helpers=field(),{patrols}=helpers.fieldRoster();
 for(const item of patrols.filter(p=>p.preview)){
  const {e,extent,step,shots}=attackExample(item,helpers);
  const ys=[];
  for(let i=0;i<135;i++){
   step(1/60);
   assert.ok(e.x>e.r&&e.y>e.r&&e.x+e.r<extent&&e.y+e.r<extent,item.role);
   ys.push(e.y);
  }
  if(item.role==='rammer')assert.ok(ys.at(-1)-ys[0]>50);
  if(item.role==='artillery'||item.role==='shooter'){
   assert.equal(shots.length,1);
   assert.equal(shots[0].attack,item.role);
   assert.equal(shots[0].r,item.role==='shooter'?3:5);
  }else assert.equal(shots.length,0);
 }
});

function recorder(){
 const ops=[];
 const ctx=new Proxy({ops,globalAlpha:1},{get:(o,k)=>o[k]??((...args)=>ops.push([k,...args]))});
 return ctx;
}

test('titan projectiles have six profiles, reduced motion is still and each tint reuses one strip',t=>{
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const live=recorder(),v={time:0,reduced:false,glow(){},shotArt:new Map()};
 const profiles=new Set();
 globalThis.document={createElement(){
  const ctx=recorder();
  return {getContext:()=>ctx};
 }};
 for(const entry of titans){
  const {shots,step}=attackExample({...entry,isBoss:true},{});
  for(let i=0;i<100;i++)step(1/60);
  const b=shots[0],before=v.shotArt.size;
  for(let i=0;i<8;i++){
   v.time=i/16;
   drawHostileShot(live,b,v);
  }
  assert.equal(v.shotArt.size,before+1);
  const tile=[...v.shotArt.values()].at(-1);
  profiles.add(JSON.stringify(tile.getContext().ops));
  const g=recorder();
  v.reduced=true;
  drawHostileShot(g,b,v);
  v.time=12.7;
  drawHostileShot(g,b,v);
  const blits=g.ops.filter(op=>op[0]==='drawImage');
  assert.equal(blits.length,2);
  assert.deepEqual(blits[0],blits[1]);
  v.reduced=false;
 }
 assert.equal(profiles.size,6);
 assert.equal(live.ops.filter(op=>op[0]==='save').length,live.ops.filter(op=>op[0]==='restore').length);
});

test('impact shards and melee swings respect reduced motion and control effects',()=>{
 const g=recorder(),v={reduced:true},enemy={x:30,y:50,r:10,role:'chaser',contactSwing:.19,contactAngle:1};
 const fx={x:40,y:55,attack:'seraph',life:.15,max:.19,radius:26};
 drawHostileImpact(g,fx,v);
 drawPatrolAttack(g,enemy,v);
 v.reduced=false;
 drawPatrolAttack(g,{...enemy,delusion:1},v);
 drawPatrolAttack(g,{...enemy,stunned:1},v);
 assert.equal(g.ops.length,0);
 drawPatrolAttack(g,enemy,v);
 drawHostileImpact(g,fx,v);
 assert.ok(g.ops.some(op=>op[0]==='fillRect'));
 assert.ok(g.ops.flat().every(value=>typeof value!=='number'||Number.isFinite(value)));
});
