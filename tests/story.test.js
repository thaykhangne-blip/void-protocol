import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {cores} from '../src/data/cores.js';
import {worlds} from '../src/data/worlds.js';
import {allStoryScenes,worldIntroScenes,worldOutroScenes,inRunCommsScenes,campaignInterludes,
 campaignConvergenceScene,corporateMemos,withEvidence} from '../src/data/story.js';
import {createNarrativeSystem} from '../src/systems/narrative.js';
import {evolutionTier} from '../src/systems/evolutionArt.js';

test('all field calls are reachable once, in order, under the original archive keys',()=>{
 assert.equal(new Set(allStoryScenes.map(s=>s.id)).size,60);
 assert.equal(allStoryScenes.length,60);
 for(const {id:w,rooms} of worlds){
  const calls=inRunCommsScenes.filter(s=>s.worldIndex===w);
  assert.deepEqual(calls.map(s=>s.room),[1,3,5,8,10,13,15,18,19]);
  for(const s of calls){
   assert.ok(s.room<rooms);
   const suffix=[3,8,13,18].includes(s.room)?'-expansion':'';
   assert.equal(s.id,'w'+(w+1)+'-comms-room-'+s.room+suffix);
  }
  const chapter=allStoryScenes.filter(s=>s.worldIndex===w);
  assert.deepEqual(chapter,[worldIntroScenes[w],...calls,worldOutroScenes[w],campaignInterludes[w]??campaignConvergenceScene]);
  const thoughts=chapter.flatMap(s=>s.lines).filter(l=>l.byCore);
  assert.ok(thoughts.length);
  for(const line of thoughts){
   assert.equal(new Set(cores.map(c=>line.byCore[c.id])).size,cores.length);
   for(const c of cores)assert.ok(line.byCore[c.id]?.trim());
  }
 }
});

test('each log unlocks the right call and the final report without changing later playthroughs',()=>{
 const logs=corporateMemos.filter(m=>m.unlockRoom===10);
 assert.equal(logs.length,5);
 for(const scene of inRunCommsScenes.filter(s=>s.room===18)){
  const here=logs.find(m=>m.worldIndex===scene.worldIndex);
  const elsewhere=logs.filter(m=>m!==here).map(m=>m.id);
  assert.equal(withEvidence(scene,elsewhere),scene);
  assert.equal(withEvidence(scene,[here.id]).lines.at(-1).text,here.reply);
 }
 const first=withEvidence(campaignConvergenceScene,logs.map(m=>m.id));
 const next=withEvidence(campaignConvergenceScene,[]);
 assert.match(first.lines[0].role,/5\/5/);
 assert.match(next.lines[0].role,/0\/5/);
 assert.notEqual(first.lines[0].text,next.lines[0].text);
 assert.equal(first.lines.length,campaignConvergenceScene.lines.length+1);
});

function fixture(t){
 const original=globalThis.document;
 const listeners={};
 function node(tag){
  const events={};
  return {tag,children:[],dataset:{},style:{setProperty(){}},classList:{add(){},remove(){}},
   setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},
   get firstElementChild(){return this.children[0];},
   append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
   focus(){},close(){this.open=false;},showModal(){this.open=true;},
   addEventListener(k,fn){events[k]=fn;},click(){events.click();}};
 }
 globalThis.document={createElement:node,addEventListener(k,fn){listeners[k]=fn;},removeEventListener(k){delete listeners[k];}};
 const dialog=node('dialog'),progress={seenScenes:[],recoveredFiles:[]},draws=[];
 const env={
  createNarrativeSystem,evolutionTier,cores,core:null,player:null,saveData:{storyProgress:progress},
  $:id=>id==='storyDialog'?dialog:node('div'),performance:{now:()=>1},sfx(){},persist(){},
  coreMedia:{},reducedMotion:{matches:false},
  paintEvolution(canvas,media,id,tier,time,reduced){draws.push({canvas,id,tier,time,reduced});}
 };
 const source=readFileSync(new URL('../src/systems/campaign.js',import.meta.url),'utf8');
 const start=source.indexOf('const narrative='),end=source.indexOf('\n});',start);
 const system=runInNewContext(source.slice(start,end+4)+'\nnarrative',env);
 const esc=()=>listeners.keydown?.({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});
 t.after(()=>{esc();if(original)globalThis.document=original;else delete globalThis.document;});
 function find(cls,n=dialog){
  if(n.className?.split(' ').includes(cls))return n;
  for(const child of n.children){const result=find(cls,child);if(result)return result;}
 }
 return {dialog,progress,draws,env,system,find,esc};
}

test('all eight pilot portraits appear on opening, survive speaker changes and replay at their recorded evolution',t=>{
 const {dialog,progress,draws,env,system,find,esc}=fixture(t);
 const call=inRunCommsScenes.find(s=>s.room===3);
 for(const c of cores){
  env.core=c;
  env.player={evoTier:3,vengeanceCrimsonMomentum:true,vengeanceBloodFrenzy:true,vengeanceRuthlessPursuit:true};
  system.play(call,{force:true});
  assert.ok(dialog.open);
  const avatar=find('dialogue-field-core-avatar');
  assert.ok(avatar['aria-label'].includes(c.name));
  assert.equal(avatar.firstElementChild,draws.at(-1).canvas);
  assert.equal(draws.at(-1).id,c.id);
  assert.equal(draws.at(-1).tier,3);
  const next=find('narrative-next');
  next.click();next.click();
  assert.equal(find('dialogue-field-core-avatar'),avatar);
  assert.equal(find('dialogue-field-line').dataset.line,call.lines[1].byCore[c.id]);
  env.reducedMotion.matches=true;
  system.paintPortrait(.5);
  assert.equal(draws.at(-1).reduced,true);
  esc();
  assert.deepEqual(progress.scenePilots[call.id],{id:c.id,tier:3});
  env.core=cores.find(other=>other!==c);
  env.player={};
  const before=JSON.stringify(progress);
  system.replay(call);
  assert.equal(draws.at(-1).id,c.id);
  assert.equal(draws.at(-1).tier,3);
  find('narrative-skip').click();
  assert.equal(JSON.stringify(progress),before);
  assert.equal(dialog.open,false);
  const count=draws.length;
  system.paintPortrait(1);
  assert.equal(draws.length,count);
 }
 assert.deepEqual(progress.seenScenes,[call.id]);
});

test('legacy calls use the checkpoint when available and never invent an Ember pilot',t=>{
 const {env,system,draws,find,esc}=fixture(t);
 system.replay(worldIntroScenes[0]);
 assert.equal(find('dialogue-field-core-avatar'),undefined);
 esc();
 env.saveData.campaignCheckpoint={runState:{coreId:'elemental',player:{evoTier:2}}};
 system.replay(worldIntroScenes[0]);
 assert.equal(draws.at(-1).id,'elemental');
 assert.equal(draws.at(-1).tier,2);
 assert.match(find('dialogue-field-core-avatar')['aria-label'],/PRISM CORE/);
});

test('advancing every transmission reveals the complete text and returns control exactly once',t=>{
 const {env,system,find,dialog}=fixture(t);
 env.core=cores[3];env.player={};
 const files=corporateMemos.map(m=>m.id);
 for(const scene of allStoryScenes){
  const call=withEvidence(scene,files);
  let completed=0;
  system.play(call,{onComplete:()=>completed++});
  for(const line of call.lines){
   assert.equal(find('dialogue-field-speaker').textContent,line.speaker);
   const next=find('narrative-next');
   next.click();
   assert.equal(find('dialogue-field-line').firstElementChild.textContent,line.byCore?.nature??line.text);
   next.click();
  }
  assert.equal(dialog.open,false);
  assert.equal(completed,1);
 }
});
