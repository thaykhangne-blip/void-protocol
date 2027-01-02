import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {signals,signalOptions} from '../src/data/signals.js';
import {worlds} from '../src/data/worlds.js';
import {specialists} from '../src/modes/patrols.js';
import {titans,campaignTitan,advanceTitan} from '../src/modes/titans.js';
import {advanceBoss} from '../src/modes/survival.js';
import {positionHollowSun,advanceHollowSun} from '../src/modes/hollowSun.js';
import {enemyArmor} from '../src/systems/armor.js';
import {drawHostileShot,drawHostileImpact,drawPatrolAttack} from '../src/render/entities/hostileArt.js';

function field(){
 const env={titans,campaignTitan,specialists,worlds,signals};
 for(const name of ['campaign/spawning','loop/singularity','ui/codex'])runInNewContext(runtimeFile(name),env);
 return env;
}

function guidePage(group,signalLog={}){
 const env=field(),modal={querySelector:()=>({querySelectorAll:()=>[]})};
 Object.assign(env,{enemyArmor,signalOptions,saveData:{storyProgress:{signalLog}},addUnifiedCodexTabs(){},
  reducedMotion:{matches:group==='signals'},$:id=>id==='modal'?modal:{classList:{remove(){}}}});
 env.showFieldGuide(group);
 return modal.innerHTML.split('<div class="registry-details');
}

test('patrol and boss records show tactics, with static icons only in the roster',()=>{
 const env=field();
 for(const group of ['patrols','bosses']){
  const entries=env.fieldRoster()[group];
  assert.equal(entries.length,group==='patrols'?13:21);
  const [list,details]=guidePage(group);
  assert.equal(list.match(/data-hull=/g).length,entries.length);
  assert.doesNotMatch(details,/canvas|record-art|record-display/);
  const cards=details.split('<article ').slice(1);
  assert.equal(cards.length,entries.length);
  for(const [i,e] of entries.entries()){
   const def=e.sun||e.well?14:enemyArmor(e);
   for(const text of [e.name,e.behavior,e.counter,e.where,def+' DEF']){
    assert.ok(text&&cards[i].includes(text),e.name);
   }
  }
 }
});

test('signal records retain their illustrations and only logged calls offer replay',()=>{
 const [list,details]=guidePage('signals',{[signals[1].id]:{index:0,returning:false}});
 assert.equal(list.match(/data-hull=/g).length,signals.length);
 assert.equal(details.match(/data-hull=/g).length,signals.length);
 assert.ok(details.includes(signals[1].choices[0].title));
 assert.deepEqual(details.match(/data-call="\d+"/g),['data-call="1"']);
});

function bossVolley(item,helpers,second=false){
 const e={r:34,...item,x:200,y:200,hp:second?45:100,maxHp:100,cd:0,bossPhase:second?2:1};
 const shots=[],volley={tempo:1,speed:1,shots:5},aim=Math.PI/2;
 const pilot={x:200,y:400,r:10},ignore=()=>{};
 if(item.captain)e.pattern=second?'fork':'fan';
 if(item.sun)positionHollowSun(e,800,600);
 function step(dt){
  if(item.sun)advanceHollowSun(e,pilot,dt,shots,1,ignore,ignore);
  else if(item.titan)advanceTitan(e,dt,pilot.x,pilot.y,volley,shots,0);
  else if(item.well){
   if(!e.salvo)e.salvo=helpers.lockSectorFan(aim,second,second);
   else if((e.salvo.left-=dt)<=0){
    helpers.fireSectorFan(e,shots,0);
    e.salvo=null;
   }
  }else advanceBoss(e,dt,volley,aim,shots,0);
 }
 return {e,shots,step};
}

test('all campaign bosses are listed and each volley fires from its locked origins',()=>{
 const env=field(),{bosses}=env.fieldRoster();
 for(const w of worlds){
  for(const room of [5,10,15]){
   const name=env.campaignBossName(room,w.id);
   assert.ok(bosses.some(e=>e.name===name),name);
  }
  assert.ok(bosses.some(e=>e.name.toUpperCase()===w.boss),w.boss);
 }
 for(const item of bosses){
  const original=JSON.stringify(item);
  for(const second of [false,true]){
   const {e,shots,step}=bossVolley(item,env,second);
   let lock,jet=false;
   for(let i=0;i<6*60;i++){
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
    if(shots.length&&!e.salvo)break;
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
  const {shots,step}=bossVolley(entry,{});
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
