import test from 'node:test';
import assert from 'node:assert/strict';
import { cores } from '../src/data/cores.js';
import { executeAutoAttack } from '../src/abilities/autoAttacks/execute.js';
import { createEffects } from '../src/systems/soundEffects.js';
import { createSoundtrack, musicScene } from '../src/systems/soundtrack.js';

test('primary attacks have distinct cues, once per volley and only with a target',()=>{
 const variants=new Set();
 for(const core of cores){
  const events=[],layers=[];
  const target={x:80,y:0,hp:100,r:10};
  const context={
   core,player:{x:0,y:0,shots:3,sideCannons:1,shotSpeed:70,damage:10,fireRate:1,hp:100,maxHp:100},
   bullets:[],enemies:[target],skillFx:[],natureDrones:[],energy:0,CORE_TARGET_RANGE:300,
   sfx:type=>events.push(type),getPrimaryAttackTarget:()=>null,
   addEnergy(){},burst(){},applyDamage(){},addLightningArc(){},rand:()=>0,
   withinCoreRange:()=>true,pick:()=>({name:'FIRE',color:'red'})
  };
  assert.equal(executeAutoAttack(context),null);
  assert.deepEqual(events,[]);
  context.getPrimaryAttackTarget=()=>target;
  executeAutoAttack(context);
  if(core.id==='nova'){
   // Aether can lose its target before a queued beam is actually emitted.
   assert.equal(context.player.aetherBeamQueue.length,3);
   assert.deepEqual(events,[]);
  }else assert.deepEqual(events,['shoot_'+core.id]);
  const effects=createEffects({currentTime:0},(...args)=>{layers.push(args);return {}},{});
  effects.play(core.id==='nova'?'aether_beam':events[0]);
  assert.ok(layers.length>=2,core.id);
  variants.add(JSON.stringify(layers));
 }
 assert.equal(variants.size,cores.length);
});

test('rapid effects throttle independently and stop pending layers on mute',()=>{
 const clock={currentTime:0},voices=[];
 const effects=createEffects(clock,(bus,time,wave,start,end,length,volume,attack,pan)=>{
  const source={start,pan,stop(when){this.stopped=when;}};
  voices.push(source);
  return source;
 },{});
 effects.play('hit',-.4);
 const count=voices.length;
 assert.ok(count>0);
 assert.ok(voices.every(source=>source.pan===-.4));
 for(let n=0;n<100;n++)effects.play('hit');
 assert.equal(voices.length,count);
 effects.play('crit');
 assert.ok(voices.length>count);
 clock.currentTime=.1;
 const offset=voices.length;
 effects.play('hit',.4);
 assert.equal(voices.length,offset+count);
 assert.notEqual(voices[offset].start,voices[0].start);
 voices[0].onended();
 effects.stop();
 assert.equal(voices[0].stopped,undefined);
 assert.ok(voices.slice(1).every(source=>source.stopped===.125));
 effects.play('hit');
 assert.equal(voices.length,offset+2*count);
});

test('title, four worlds, quieter breaks and both boss phases use the intended music layers',()=>{
 const title=musicScene('start',2);
 assert.equal(musicScene('playing',-1,'training').track,title.track);
 const tracks=new Set([title.track]);
 for(let world=0;world<4;world++){
  const fight=musicScene('playing',world,'singularity');
  tracks.add(fight.track);
  assert.equal(fight.intensity,1);
  for(const state of ['cutscene','portal','paused','levelup','dead']){
   const quiet=musicScene(state,world,'finalboss',2);
   assert.equal(quiet.track,fight.track);
   assert.equal(quiet.intensity,0);
   assert.ok(quiet.level<fight.level);
  }
  assert.equal(musicScene('playing',world,'miniboss').intensity,2);
  assert.equal(musicScene('playing',world,'finalboss',2).intensity,3);
  assert.ok(musicScene('playing',world,'finalboss',1,true).level<fight.level);
 }
 assert.equal(tracks.size,5);
});

test('one scheduler uses the audio clock, drops missed beats and fades the old track',t=>{
 const tasks=new Set(),notes=[],gains=[];
 t.mock.method(globalThis,'setInterval',fn=>{tasks.add(fn);return fn;});
 t.mock.method(globalThis,'clearInterval',fn=>tasks.delete(fn));
 function node(){return {connect:target=>target,delayTime:{},gain:{setTargetAtTime(value){this.value=value;}}};}
 const ac={currentTime:0,state:'suspended',createDelay:node,createGain(){
  const gain=node();
  gains.push(gain.gain);
  return gain;
 }};
 let scene=musicScene('playing',0,'finalboss',2);
 const score=createSoundtrack(ac,(bus,time,wave,from,to,duration,level)=>{
  assert.ok([time,from,to,duration,level].every(value=>Number.isFinite(value)&&value>0));
  notes.push(time);
 },{},()=>scene);
 score.start();
 score.start();
 assert.equal(tasks.size,1);
 assert.equal(notes.length,0);
 const [tick]=tasks;
 ac.state='running';
 tick();
 assert.ok(notes.length>0);
 const initial=notes.length;
 tick();
 assert.equal(notes.length,initial);
 ac.currentTime=30;
 tick();
 assert.ok(notes.length>initial&&notes.length<initial+20);
 assert.ok(notes.slice(initial).every(time=>time>=30&&time<30.15));
 const firstGain=gains[0];
 scene=musicScene('paused',0);
 tick();
 assert.equal(firstGain.value,scene.level);
 const next=gains.length;
 scene=musicScene('playing',1,'singularity');
 tick();
 assert.equal(firstGain.value,0);
 assert.equal(gains[next].value,scene.level);
 score.stop();
 assert.equal(gains[next].value,0);
 assert.equal(tasks.size,0);
});
