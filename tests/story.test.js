import {signalEnding} from '../src/data/signals.js';
import {enemyArmor,singularityArmor} from '../src/systems/armor.js';
import {runtimeSource,runtimeFile} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {cores} from '../src/data/cores.js';
import {campaignRules} from '../src/modes/routes.js';
import {campaignTitan} from '../src/modes/titans.js';
import {positionHollowSun} from '../src/modes/hollowSun.js';
import {shouldSimulate} from '../src/systems/framePolicy.js';
import {worlds,terminus} from '../src/data/worlds.js';
import {allStoryScenes,worldIntroScenes,worldOutroScenes,inRunCommsScenes,campaignInterludes,
 campaignConvergenceScene,corporateMemos,withEvidence,bossArrival,loreRecovery,survivalEncounter} from '../src/data/story.js';
import {createNarrativeSystem} from '../src/systems/narrative.js';
import {evolutionTier} from '../src/render/evolutionArt.js';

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
   getContext(){
    const clearRect=()=>{this.pixels=[];};
    const fillRect=(...rect)=>this.pixels.push(rect);
    return {clearRect,fillRect};
   },
   setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},
   get firstElementChild(){return this.children[0];},
   append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
   focus(){},close(){this.open=false;},showModal(){this.open=true;},
   addEventListener(k,fn){events[k]=fn;},click(){events.click();}};
 }
 globalThis.document={createElement:node,addEventListener(k,fn){listeners[k]=fn;},removeEventListener(k){delete listeners[k];}};
 const dialog=node('dialog'),progress={seenScenes:[],recoveredFiles:[]},draws=[],frames=[];
 const env={
  createNarrativeSystem,evolutionTier,cores,core:null,player:null,saveData:{storyProgress:progress},
  $:id=>id==='storyDialog'?dialog:node('div'),performance:{now:()=>1},sfx(){},persist(){},
  coreMedia:{art:new Map()},fleetArt:{},sunTexture(){},
  paintStoryShot(canvas,scene,pilot,index,elapsed,portrait,reduced){
   frames.push({canvas,scene,pilot,index,elapsed,portrait,reduced});
  },
  reducedMotion:{matches:false},
  paintEvolution(canvas,media,id,tier,time,reduced){draws.push({canvas,id,tier,time,reduced});}
 };
 const source=runtimeSource('campaign');
 const start=source.indexOf('const narrative='),end=source.indexOf('\n});',start);
 const system=runInNewContext(source.slice(start,end+4)+'\nnarrative',env);
 const esc=()=>listeners.keydown?.({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});
 t.after(()=>{esc();if(original)globalThis.document=original;else delete globalThis.document;});
 function find(cls,n=dialog){
  if(n.className?.split(' ').includes(cls))return n;
  for(const child of n.children){const result=find(cls,child);if(result)return result;}
 }
 return {dialog,progress,draws,frames,env,system,find,esc};
}

test('V-Corp briefs a solo Cleaner about Singularities before the first room reveals the monsters',()=>{
 const briefing=worldIntroScenes[0];
 const workOrder=[briefing.subtitle,...briefing.lines.map(l=>l.text)].join(' ');
 assert.match(workOrder,/alone/);
 assert.match(workOrder,/Singularities/);
 assert.doesNotMatch(workOrder,/monsters?|swarm|hostiles?|infestation/i);
 assert.ok(briefing.lines.some(l=>l.speaker==='I.D.G.A.F.'&&l.text.includes('Interstellar Diagnostics and Governance Automation Facilitator')));
 const discovery=inRunCommsScenes.find(s=>s.worldIndex===0&&s.room===1);
 assert.ok(discovery.lines.some(l=>l.speaker==='CLEANER'&&/monsters/i.test(l.text)));
});

test('the mandatory route exposes the experiment and board approval without optional evidence',()=>{
 const script=allStoryScenes.map(scene=>withEvidence(scene,[]).lines.map(line=>line.text).join(' ')).join(' ');
 assert.match(script,/Totally Experimental Elemental Airship/);
 assert.match(script,/Dr. P.*seeded the gate.*other four.*every quarter for three years/);
 assert.ok(allStoryScenes.flatMap(s=>s.lines).filter(l=>l.speaker==='V-CORP').every(l=>l.role==='PRERECORDED'));
});

test('the flight, launch and Core choices carry through to the escape and archive',()=>{
 const at=(w,room)=>inRunCommsScenes.find(s=>s.worldIndex===w&&s.room===room);
 const script=scene=>scene.lines.map(l=>l.text).join(' ');
 assert.match(script(worldIntroScenes[0]),/nerve signals/);
 assert.match(script(at(0,3)),/Maintenance Seven.*radio/);
 assert.match(script(at(0,19)),/headquarters/);
 const rest=at(0,13).lines.find(l=>l.byCore);
 assert.ok(rest.text);
 assert.deepEqual(Object.keys(rest.byCore).sort(),cores.map(c=>c.id).sort());
 assert.match(script(at(3,10)),/detained.*hearing/);
 assert.match(script(at(4,19)),/Seven’s radio/);
 assert.match(script(worldOutroScenes[4]),/our Core/);
});

test('every evidence and distress call variant keeps the only payoff at the very end',()=>{
 const logs=corporateMemos.filter(m=>m.reply);
 const payoff='I don’t give a fuck.';
 assert.equal(allStoryScenes.flatMap(s=>s.lines).filter(l=>l.text===payoff).length,1);
 for(let mask=0;mask<32;mask++)for(const decision of [null,0,1,2]){
  const ids=logs.filter((_,i)=>mask&(1<<i)).map(m=>m.id);
  const {lines}=signalEnding(withEvidence(campaignConvergenceScene,ids),decision);
  assert.equal(lines.at(-1).speaker,'I.D.G.A.F.');
  assert.equal(lines.at(-1).text,payoff);
  assert.match(lines.at(-2).text,/company’s procedure/);
  assert.equal(lines.filter(l=>l.text===payoff).length,1);
 }
});

test('all dialogue including evidence, archives and encounter inserts uses the three comms portraits',()=>{
 const files=corporateMemos.map(m=>m.id);
 const scenes=[...allStoryScenes,...allStoryScenes.map(s=>withEvidence(s,files)),
  withEvidence(campaignConvergenceScene,[]),withEvidence(campaignConvergenceScene,files.slice(0,2)),
  ...corporateMemos.map(loreRecovery)];
 for(const {id,boss} of worlds){
  for(const room of [5,10,15,20])scenes.push(bossArrival(id,room,boss));
  for(const defeated of [false,true])scenes.push(survivalEncounter(id,{type:boss,defeated}));
 }
 const voices=new Set(scenes.flatMap(s=>s.lines.map(l=>l.speaker)));
 const moods=new Set(scenes.flatMap(s=>s.lines.map(l=>l.expression)));
 assert.deepEqual(moods,new Set(['calm','dry','angry','warm','worried','alarmed']));
 assert.deepEqual(voices,new Set(['CLEANER','V-CORP','I.D.G.A.F.']));
 assert.doesNotMatch(JSON.stringify([scenes,corporateMemos]),/\bMara\b/i);
});

test('each display speaks during the reveal, settles on show text and respects reduced motion',t=>{
 const {system,env,find,esc}=fixture(t);
 for(const speaker of ['CLEANER','I.D.G.A.F.','V-CORP']){
  const poses=new Set();
  for(const expression of ['calm','warm','dry','alarmed','worried','angry']){
   const line={speaker,expression,text:'Hello there.'};
   const call={...worldIntroScenes[0],lines:[line]};
   system.play(call,{force:true});
   const face=find('story-speaker-display');
   assert.equal(find('story-speaker-avatar').dataset.expression,expression);
   const rest=JSON.stringify(face.pixels);
   poses.add(rest);
   system.paintPortrait(.2);
   assert.notEqual(JSON.stringify(face.pixels),rest);
   find('narrative-next').click();
   assert.equal(JSON.stringify(face.pixels),rest);
   const still=face.pixels;
   system.paintPortrait(1);
   assert.equal(face.pixels,still);
   esc();
   env.reducedMotion.matches=true;
   system.replay(call);
   const replay=find('story-speaker-display');
   system.paintPortrait(1);
   assert.equal(JSON.stringify(replay.pixels),rest);
   esc();
   env.reducedMotion.matches=false;
  }
  assert.equal(poses.size,6,speaker);
 }
});

test('the active speaker changes on live and replayed lines, even without a recorded Core',t=>{
 const {system,find,esc,progress}=fixture(t);
 const briefing=worldIntroScenes[0];
 for(const presentation of ['field','cinematic']){
  const scene={...briefing,presentation};
  for(const replay of [false,true]){
   if(replay)system.replay(scene);
   else system.play(scene,{force:true});
   for(const line of scene.lines){
    assert.equal(find('dialogue-field-core-avatar'),undefined);
    assert.ok(find('story-speaker-avatar'));
    assert.equal(find('story-turn').dataset.speaker,line.speaker);
    assert.equal(find(presentation==='field'?'dialogue-field-speaker':'narrative-speaker').textContent,line.speaker);
    const next=find('narrative-next');
    if(presentation==='field')next.click();
    next.click();
   }
   assert.equal(find('story-speaker-avatar'),undefined);
   esc();
  }
 }
 assert.deepEqual(progress.seenScenes,[briefing.id]);
});

test('all nine pilot portraits appear on opening, survive speaker changes and replay at their recorded evolution',t=>{
 const {dialog,progress,draws,env,system,find,esc}=fixture(t);
 const call=inRunCommsScenes.find(s=>s.room===3);
 const memory=call.lines.findIndex(l=>l.byCore);
 assert.ok(memory>0);
 for(const c of cores){
  env.core=c;
  env.player={evoTier:3,vengeanceCrimsonMomentum:true,vengeanceBloodFrenzy:true,vengeanceRuthlessPursuit:true};
  system.play(call,{force:true});
  assert.ok(dialog.open);
  const avatar=find('dialogue-field-core-avatar');
  assert.ok(avatar['aria-label'].includes(c.name));
  assert.equal(avatar.firstElementChild,draws.at(-1).canvas);
  assert.equal(find('dialogue-pilot-name').firstElementChild.textContent,c.reliquary.toUpperCase());
  assert.equal(draws.at(-1).id,c.id);
  assert.equal(draws.at(-1).tier,3);
  for(let i=0;i<memory;i++){
   const next=find('narrative-next');
   next.click();next.click();
   assert.equal(find('dialogue-field-core-avatar'),avatar);
  }
  assert.equal(find('dialogue-field-line').dataset.line,call.lines[memory].byCore[c.id]);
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
   assert.equal(find('story-turn').dataset.speaker,line.speaker);
   assert.ok(find('story-speaker-avatar'));
   const next=find('narrative-next');
   next.click();
   assert.equal(find('dialogue-field-line').firstElementChild.textContent,line.byCore?.nature??line.text);
   next.click();
  }
  assert.equal(dialog.open,false);
  assert.equal(completed,1);
 }
});

test('nine Reliquaries, five memories, twenty boss encounters and ten recovered objects',()=>{
 assert.equal(new Set(cores.map(c=>c.reliquary)).size,9);
 const memories=allStoryScenes.filter(s=>s.flashback);
 assert.deepEqual(memories.map(s=>s.worldIndex),worlds.map(w=>w.id));
 assert.equal(new Set(memories.map(s=>s.shot)).size,worlds.length);
 for(const {id:w,boss} of worlds){
  assert.equal(worldIntroScenes[w].shot,'boarding');
  for(const n of [5,10,15,20]){
   const arrival=bossArrival(w,n,boss);
   assert.equal(arrival.shot,'arrival');
   assert.ok(arrival.lines[0].text);
   const after=n===20?worldOutroScenes[w]:inRunCommsScenes.find(s=>s.worldIndex===w&&s.room===n);
   assert.equal(after.shot,'defeat');
   assert.equal(after.encounter||after.room,arrival.encounter);
  }
 }
 assert.equal(corporateMemos.length,10);
 for(const memo of corporateMemos){
  const shot=loreRecovery(memo);
  assert.equal(shot.shot,'record');
  assert.equal(shot.lines[0].text,memo.summary);
  assert.equal(shot.worldIndex,memo.worldIndex);
  assert.equal(shot.clue,memo.unlockRoom===10);
 }
});

test('a flashback keeps one stage across lines, releases it on skip and leaves ordinary calls untouched',t=>{
 const {system,find,env,esc,frames}=fixture(t);
 env.core=cores[0];env.player={};
 let resumed=0;
 system.play(allStoryScenes.find(s=>s.flashback),{onComplete(){resumed++;}});
 const film=find('story-cinema');
 assert.equal(frames[0].canvas,film);
 assert.equal(frames[0].elapsed,0);
 assert.ok(frames[0].portrait);
 assert.equal(film.width,480);
 assert.equal(film.height,156);
 assert.match(film['aria-label'],/Flashback/);
 const next=find('narrative-next');
 next.click();next.click();
 assert.equal(find('story-cinema'),film);
 env.reducedMotion.matches=true;
 system.paintPortrait(performance.now()*.001+1);
 assert.equal(frames.at(-1).index,1);
 assert.equal(frames.at(-1).reduced,true);
 const count=frames.length;
 esc();
 system.paintPortrait(2);
 assert.equal(frames.length,count);
 assert.equal(find('story-cinema'),undefined);
 assert.equal(resumed,1);
 system.play(inRunCommsScenes[0]);
 assert.equal(find('story-cinema'),undefined);
});

test('pickup and boss inserts drain in order, resume status clocks and checkpoint only on return',()=>{
 const calls=[],clocks=[];
 let saved=0,cleared=0,resume,time=0;
 const env={currentWorld:0,room:10,roomObjective:{arrival:'STEEL BASILISK',recovered:'log-ashen-safety'},
  survival:null,corporateMemos,bossArrival,loreRecovery,survivalEncounter,state:'playing',enemies:[],blackHole:null,
  movement:{clear(){cleared++;}},performance:{now:()=>time},saveRunCheckpoint(){saved++;},
  resumeStatusClocks(_enemies,_hole,start,end){clocks.push(end-start);},
  narrative:{play(scene,opts){
   assert.ok(opts.force);
   assert.equal(opts.markSeen,false);
   calls.push(scene);resume=opts.onComplete;env.state='cutscene';
  }}};
 const fn=runtimeSource('campaign').match(/function playEncounterInsert\(\)\{[\s\S]*?\n\}/)[0];
 runInNewContext(fn,env);
 function play(shot){
  env.playEncounterInsert();
  assert.equal(env.state,'cutscene');
  assert.equal(calls.at(-1).shot,shot);
  assert.equal(saved,calls.length-1);
  time+=1300;resume();
  assert.equal(env.state,'playing');
  assert.equal(saved,calls.length);
 }
 play('record');
 assert.equal(env.roomObjective.arrival,'STEEL BASILISK');
 play('arrival');
 assert.equal(calls[1].title,'STEEL BASILISK');
 env.playEncounterInsert();
 assert.equal(calls.length,2);
 const boss={type:'RIME MONARCH',pattern:'monarch',titan:true};
 env.survival={cinematics:[boss,{...boss,defeated:true}]};
 play('arrival');
 // Pre-banter checkpoints may have a defeat queued. It cannot grab control.
 let reactions=0;
 env.player={};
 env.runBanter={bossDefeated(p){assert.equal(p,env.player);reactions++;}};
 env.playEncounterInsert();
 env.playEncounterInsert();
 assert.equal(reactions,1);
 assert.equal(env.state,'playing');
 assert.equal(calls.length,3);
 assert.equal(cleared,3);
 assert.deepEqual(clocks,[1300,1300,1300]);
});

test('live boss rooms wait for the fade, play each insert once, then resume flight',t=>{
 const {env,system,find,esc,progress}=fixture(t);
 let ticks=0,now=0;
 const checkpoints=[];
 const idle=()=>{};
 Object.assign(env,{enemyArmor,singularityArmor,worlds,terminus,corporateMemos,bossArrival,loreRecovery,survivalEncounter,
  campaignRules,campaignTitan,positionHollowSun,shouldSimulate,roomPlan:[],narrative:system,
  camera:{},movement:{clear:idle},combatVisuals:{reset:idle,advance:idle},signatures:{reset:idle,advance:idle},
  core:cores.find(c=>c.id==='corvus'),player:{r:10,hp:108},W:1000,H:700,companionCombatState:{},
  survival:null,drill:null,ultimateCinematic:null,station:null,level:4,run:1,cleared:4,
  blackHole:null,randomCoreEdge:()=>({edge:'left'}),clearRoomProjectiles:idle,clearFlashRoomEffects:idle,
  clearNatureRoomEffects:idle,clearAuralisRoomEffects:idle,xpRequired:()=>30,rand:(x,y)=>(x+y)/2,
  fleetSlots:()=>24,notify:idle,resumeStatusClocks:idle,update(){ticks++;},updateFieldDelivery:idle,
  saveRunCheckpoint(){checkpoints.push({...env.roomObjective});},last:0,canvasDirty:false,
  hoveredWorldPreview:null,updateRunBanter:idle,syncScreenGraphics:idle,shouldPaint:()=>false,requestAnimationFrame:idle,
  performance:{now:()=>now}});
 const src=runtimeFile('campaign/worlds');
 const rooms=runtimeFile('campaign/rooms'),spawn=runtimeFile('campaign/spawning');
 runInNewContext([src.slice(src.indexOf('function world()')),
  rooms.slice(rooms.indexOf('function enterRoom()'),rooms.indexOf('function createKeyMaze()')),
  spawn.slice(spawn.indexOf('function campaignBossName(')),runtimeFile('loop/frame')].join('\n'),env);
 const step=()=>env.frame(now+=33);
 for(const {id} of worlds){
  for(const room of [5,10,15,20,10]){
   const firstLog=room===10&&!progress.recoveredFiles.some(key=>corporateMemos.some(m=>m.id===key&&m.worldIndex===id));
   Object.assign(env,{state:'playing',currentWorld:id,room,roomTransition:{phase:'in'}});
   env.enterRoom();
   assert.equal(room===20?env.blackHole.armor:env.enemies[0].armor,room===20?14:12);
   const name=room===20?worlds[id].boss:env.enemies[0].type;
   step();
   assert.equal(system.sceneId,undefined);
   env.roomTransition=null;
   const before=ticks;
   step();
   if(firstLog){
    assert.equal(system.sceneId,'recovered-'+progress.recoveredFiles.at(-1));
    esc();
    assert.equal(checkpoints.at(-1).arrival,name);
    step();
   }
   assert.equal(system.sceneId,'arrival-'+id+'-'+room);
   assert.equal(find('story-cinema')['aria-label'],name);
   step();
   assert.equal(ticks,before);
   esc();
   assert.equal(checkpoints.at(-1).arrival,undefined);
   step();
   assert.equal(ticks,before+1);
   assert.equal(system.sceneId,undefined);
  }
 }
 assert.equal(progress.recoveredFiles.length,5);
 assert.equal(checkpoints.length,30);
});
