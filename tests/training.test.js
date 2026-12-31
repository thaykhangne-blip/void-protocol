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
  assert.deepEqual(course.map(t=>t.id),drills.map(t=>t.id));
  assert.equal(course[3].title,coreDetails[id].skillName);
  assert.equal(course[4].title,coreDetails[id].ultimateName);
  for(let i=2;i<=4;i++){
   const drill=createDrill(i,id);
   assert.ok(!lessons.has(drill.hint));
   lessons.add(drill.hint);
   const targets=trainingTargets(drill);
   assert.ok(targets.length>0&&targets.every(({x,y})=>Math.hypot(x,y)<1.2));
   if(i===2)assert.equal(targets.length,drill.goal);
   if(i===3)assert.equal(drill.goal,id==='nature'?2:1);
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
 assert.throws(()=>createDrill(6,'nova'),RangeError);
});

test('training keeps separate chapter clears across reloads and preserves old Ember clears',()=>{
 const checkpoint={world:1,room:4},save={campaignCheckpoint:checkpoint};
 assert.ok(!completeChapter(save,'none','skill'));
 assert.ok(!completeChapter(save,'nova','unknown'));
 for(const chapter of drills)assert.ok(completeChapter(save,'nova',chapter.id));
 assert.equal(save.trainingComplete,true);
 assert.equal(save.campaignCheckpoint,checkpoint);
 const loaded=JSON.parse(JSON.stringify(save));
 assert.deepEqual(completedChapters(loaded,'ember'),[]);
 assert.deepEqual(completedChapters(loaded,'nova'),drills.map(d=>d.id));
 assert.ok(!completeChapter(loaded,'nova','portal'));
 const legacy={trainingComplete:true};
 assert.ok(completeChapter(legacy,'flash','skill'));
 assert.deepEqual(completedChapters(legacy,'ember'),drills.map(d=>d.id));
 assert.deepEqual(completedChapters(legacy,'flash'),['skill']);
 assert.deepEqual(completedChapters(legacy,'frost'),[]);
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
 game.launchTraining('flash',4,false);
 assert.deepEqual(launches,[[-1,'flash']]);
});
