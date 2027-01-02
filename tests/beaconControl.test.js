import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {campaignRules} from '../src/modes/routes.js';
import {runtimeFile} from './runtimeSource.js';

function room(){
 const nodes=['A','B','C'].map((label,i)=>({label,x:200*i,y:0,r:25,progress:0,captured:false}));
 const g={
  state:'playing',roomType:'multiObjective',roomObjective:{kills:0,...campaignRules('multiObjective',17,4)},blackHole:null,
  objectiveNodes:nodes,player:{x:0,y:0},enemies:[],energy:0,clears:0,rings:[],
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),sfx(){},notify(){},burst(){},
  addEnergy:n=>g.energy+=n,completeObjectiveRoom:()=>g.clears++,
  ctx:{save(){},restore(){},translate(){},beginPath(){},stroke(){},fill(){},fillText(){},
   arc(x,y,r,start,end){if(r===25)g.rings.push((end-start)/(Math.PI*2));}}
 };
 runInNewContext(runtimeFile('loop/objectives')+'\n'+runtimeFile('render/objectives'),g);
 return g;
}

test('Beacon Control fills each ring over three seconds and pays once per capture',()=>{
 const g=room();
 for(const [index,node] of g.objectiveNodes.entries()){
  g.player.x=node.x;
  for(let i=0;i<90;i++)g.updateObjectives(1/60);
  g.rings.length=0;
  g.drawObjectives();
  assert.ok(Math.abs(g.rings[index]-.5)<1e-9);
  for(let i=90;i<179;i++)g.updateObjectives(1/60);
  assert.equal(node.captured,false);
  g.updateObjectives(1/60);
  assert.equal(node.progress,3);
  assert.equal(node.captured,true);
  assert.equal(g.energy,5*(index+1));
  assert.equal(g.roomObjective.kills,index+1);
  assert.equal(g.clears,index===2?1:0);
 }
});

test('Leaving or contesting a beacon still drains progress at half speed',()=>{
 const g=room(),[node]=g.objectiveNodes;
 g.updateObjectives(2);
 g.player.y=100;
 g.updateObjectives(1);
 assert.equal(node.progress,1.5);
 g.player.y=0;
 g.enemies.push({x:10,y:0,hp:1});
 g.updateObjectives(1);
 assert.equal(node.progress,1);
 g.enemies[0].hp=0;
 g.updateObjectives(1.99);
 assert.equal(node.captured,false);
 g.updateObjectives(.1);
 assert.equal(node.captured,true);
 assert.equal(node.progress,3);
});
