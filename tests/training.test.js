import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {coreDetails} from '../src/data/coreGuide.js';
import {completeChapter,completedChapters,createDrill,drills,trainingChapters,trainingTargets} from '../src/modes/training.js';

test('each core has its own playable attack, skill and ultimate lessons',()=>{
 const lessons=new Set();
 for(const {id} of cores){
  const course=trainingChapters(id);
  assert.deepEqual(course.map(t=>t.id),['attack','skill','ultimate','combo']);
  assert.equal(course[1].title,coreDetails[id].skillName);
  assert.equal(course[2].title,coreDetails[id].ultimateName);
  for(let i=0;i<=2;i++){
   const drill=createDrill(i,id);
   assert.ok(!lessons.has(drill.hint));
   lessons.add(drill.hint);
   const targets=trainingTargets(drill);
   assert.ok(targets.length>0&&targets.every(({x,y})=>Math.hypot(x,y)<1.2));
   if(i===0)assert.equal(targets.length,drill.goal);
   if(i===1)assert.equal(drill.goal,id==='nature'?2:1);
   assert.equal(drill.record('move'),false);
   for(let n=0;n<drill.goal;n++){
    assert.equal(drill.done,false);
    assert.equal(drill.record(drill.id),true);
   }
   assert.equal(drill.done,true);
   assert.equal(drill.advance(15),true);
   assert.equal(drill.advance(15),false);
  }
 }
 assert.throws(()=>createDrill(0,'unknown'),RangeError);
 assert.throws(()=>createDrill(4,'nova'),RangeError);
});

test('combo steps require the right casts in order and display the next input',()=>{
 for(const {id} of cores){
  const drill=createDrill(3,id);
  const keys=id==='nature'?'EEQ':['frost','elemental'].includes(id)?'QE':'EQ';
  assert.equal(drill.total,4);
  for(const key of keys){
   assert.equal(drill.cue.key,key);
   assert.equal(drill.record(key==='E'?'ultimate':'skill'),false);
   assert.equal(drill.advance(30),false);
   assert.ok(drill.record(key==='E'?'skill':'ultimate'));
  }
  assert.equal(drill.done,true);
  assert.equal(drill.advance(5),true);
 }
});

test('controls and core courses have independent progress across reloads',()=>{
 const checkpoint={world:1,room:4},save={campaignCheckpoint:checkpoint};
 assert.ok(!completeChapter(save,'none','skill'));
 assert.ok(!completeChapter(save,'nova','portal'));
 assert.ok(!completeChapter(save,'basic','combo'));
 for(const chapter of trainingChapters('nova'))assert.ok(completeChapter(save,'nova',chapter.id));
 assert.deepEqual(completedChapters(save,'basic'),[]);
 assert.equal(save.trainingComplete,undefined);
 for(const chapter of drills)assert.ok(completeChapter(save,'basic',chapter.id));
 assert.equal(save.trainingComplete,true);
 assert.equal(save.campaignCheckpoint,checkpoint);
 const loaded=JSON.parse(JSON.stringify(save));
 assert.deepEqual(completedChapters(loaded,'ember'),[]);
 assert.deepEqual(completedChapters(loaded,'basic'),drills.map(d=>d.id));
 assert.deepEqual(completedChapters(loaded,'nova'),['attack','skill','ultimate','combo']);
 assert.ok(!completeChapter(loaded,'nova','combo'));
});

test('old shared controls count once, with combat progress retained per core',()=>{
 const legacy={trainingComplete:true};
 assert.ok(completeChapter(legacy,'flash','skill'));
 assert.deepEqual(completedChapters(legacy,'basic'),drills.map(d=>d.id));
 assert.deepEqual(completedChapters(legacy,'ember'),['attack','skill','ultimate']);
 assert.deepEqual(completedChapters(legacy,'flash'),['skill']);
 assert.deepEqual(completedChapters(legacy,'frost'),[]);
 const previous={trainingChapters:{nature:['move','attack','skill'],frost:['move','portal']}};
 assert.deepEqual(completedChapters(previous,'basic'),['move','attack','skill','portal']);
 assert.ok(completeChapter(previous,'frost','ultimate'));
 assert.deepEqual(previous.trainingChapters,{
  basic:['move','attack','skill','portal'],nature:['attack','skill'],frost:['ultimate']
 });
 assert.deepEqual(completedChapters(previous,'basic'),['move','attack','skill','portal']);
});

test('the launch path checks core access and valid chapter before entering the sector',()=>{
 const launches=[];
 const game={currentWorld:2,trainingChapters,isCoreUnlocked:id=>id==='flash',
  loadSectorGraphics:(world,title,start,id)=>launches.push([world,id])};
 runInNewContext(runtimeFile('training/menu'),game);
 for(const [id,index] of [['nova',0],['flash',-1],['flash',1.5],['flash',6],['flash','0']]){
  game.launchTraining(id,index,false);
  assert.equal(game.currentWorld,2);
 }
 game.launchTraining('flash',3,false);
 game.launchTraining('basic',5,false);
 assert.deepEqual(launches,[[-1,'flash'],[-1,'ember']]);
});
