import test from 'node:test';
import assert from 'node:assert/strict';
import {audioPreferences, createGameAudio} from '../src/audio/audio.js';
import {createSoundtrack, musicMode, playStep} from '../src/audio/soundtrack.js';
import {executeAutoAttack} from '../src/abilities/autoAttacks/execute.js';
import {cores} from '../src/data/cores.js';
import {feedback} from '../src/audio/feedback.js';
import {coreSounds} from '../src/audio/coreSounds.js';
import {coreCue} from '../src/render/coreMedia.js';

test('older saves keep independent toggles and a deliberately silent volume',()=>{
 assert.deepEqual(audioPreferences({musicVolume:0,sfxEnabled:false}),{
  musicVolume:0,musicEnabled:true,sfxVolume:.8,sfxEnabled:false
 });
 assert.deepEqual(audioPreferences({sfxVolume:4,musicVolume:'bad',musicEnabled:false}),{
  musicVolume:.32,musicEnabled:false,sfxVolume:1,sfxEnabled:true
 });
 assert.equal(audioPreferences({sfxVolume:-1}).sfxVolume,0);
});

test('each world has its own score with a quiet mix and additional boss voices',()=>{
 assert.equal(musicMode('paused','miniboss'),'quiet');
 assert.equal(musicMode('cutscene','finalboss'),'quiet');
 assert.equal(musicMode('playing','miniboss'),'boss');
 assert.equal(musicMode('playing','finalboss'),'boss');
 assert.equal(musicMode('playing','singularity'),'combat');
 assert.equal(musicMode('portal','finalboss'),'ambient');
 const scores=new Set();
 for(let world=0;world<5;world++){
  const layers=['ambient','combat','boss'].map(mode=>{
   const notes=[];
   for(let step=0;step<256;step++){
    playStep((time,from,to,length,wave,peak,attack=.004,pan=0)=>{
     assert.ok(time>=step&&from>0&&to>0&&length>attack&&peak>0&&Math.abs(pan)<=1);
     notes.push([time,from,wave]);
    },world,step,step,mode);
   }
   return notes;
  });
  assert.ok(layers[0].length<layers[1].length&&layers[1].length<layers[2].length);
  assert.ok(!layers[0].some(note=>note[2]==='noise'));
  scores.add(JSON.stringify(layers[1]));
 }
 assert.equal(scores.size,5);
});

test('the audio clock skips missed beats and keeps one scheduler across world switches',t=>{
 const timers=new Set(), starts=[], tracks=[];
 t.mock.method(globalThis,'setInterval',fn=>{timers.add(fn);return fn;});
 t.mock.method(globalThis,'clearInterval',fn=>timers.delete(fn));
 const context={
  currentTime:0,state:'running',
  createGain(){
   const track={connect(){},gain:{setTargetAtTime(value){this.value=value;}}};
   tracks.push(track);
   return track;
  }
 };
 const live={state:'playing',roomType:'finalboss',world:-1};
 const music=createSoundtrack(context,{},()=>when=>starts.push(when),()=>live);
 music.start();
 music.start();
 assert.equal(timers.size,1);
 assert.ok(starts.length);
 const [tick]=timers;
 starts.length=0;
 context.currentTime=40;
 tick();
 assert.ok(starts.length<20&&starts.every(time=>time>=40));
 live.state='paused';
 tick();
 assert.ok(tracks[0].gain.value<1);
 live.world=2;
 tick();
 assert.equal(tracks.length,2);
 assert.equal(tracks[0].gain.value,0);
 assert.equal(timers.size,1);
 music.stop();
 assert.equal(timers.size,0);
 assert.equal(tracks[1].gain.value,0);
});

test('primary fire plays one cue per volley and leaves Aether to its delayed beams',()=>{
 const noop=()=>{};
 for(const core of cores){
  const calls=[], target={x:1,y:0,hp:100,r:5};
  const context={
   core,player:{x:0,y:0,damage:10,fireRate:1,shots:3,baseShots:1,shotSpeed:400},
   sfx:name=>calls.push(name),reapCrescent:noop,enemies:[target],getPrimaryAttackTarget:()=>null,
   energy:0,addEnergy:noop,applyDamage:noop,burst:noop,addLightningArc:noop,
   natureDrones:[],skillFx:[],bullets:[],CORE_TARGET_RANGE:440,
   pick:items=>items[0],ELEMENTAL_CORE_ELEMENTS:[{name:'FIRE'}],rand:()=>0,withinCoreRange:()=>true
  };
  assert.equal(executeAutoAttack(context),null);
  assert.deepEqual(calls,[]);
  context.getPrimaryAttackTarget=()=>target;
  executeAutoAttack(context);
  assert.deepEqual(calls,core.id==='nova'?[]:['shoot_'+core.id]);
 }
});

test('every core has distinct attack, E, Q charge and Q release voices',()=>{
 const heard=new Set();
 for(const {id} of cores){
  for(const action of ['attack','skill','charge','ultimate']){
   const notes=coreSounds[id][action];
   const key=JSON.stringify(notes);
   assert.ok(notes.length&&!heard.has(key),id+' '+action);
   heard.add(key);
   for(const [from,to,length,wave,peak,delay=0,attack=.004,pan=0] of notes){
    assert.ok(from>0&&to>0&&length>attack&&attack>0&&peak>0&&delay>=0&&Math.abs(pan)<=1);
    assert.ok(['sine','triangle','sawtooth','noise'].includes(wave));
    if(action==='charge')assert.ok(length+delay<=1.7);
   }
  }
 }
});

test('synths and samples share the effects bus and obey mute, visibility and burst limits',t=>{
 const sources=[],gains=[];
 const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},
  setTargetAtTime(value){this.value=value;},cancelScheduledValues(){}});
 const node=()=>({connect(output){this.output=output;return output;}});
 function source(){
  return {...node(),frequency:param(),playbackRate:{},start(...args){this.args=args;sources.push(this);},
   stop(time){this.stopAt=time;}};
 }
 const ac={
  currentTime:0,state:'running',destination:{},
  createDynamicsCompressor:()=>({...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}}),
  createGain(){const gain={...node(),gain:param()};gains.push(gain);return gain;},
  createOscillator:source,createBufferSource:source,createBiquadFilter:source,
  createStereoPanner:()=>({...node(),pan:{}}),
  createBuffer:()=>({getChannelData:()=>new Float32Array(20)})
 };
 globalThis.window={AudioContext:class {constructor(){return ac;}}};
 globalThis.document={hidden:false};
 t.after(()=>{delete globalThis.window;delete globalThis.document;});
 const prefs=audioPreferences({musicEnabled:false,sfxVolume:.47});
 const audio=createGameAudio({preferences:()=>prefs,coreCue,sounds:{}});
 audio.sfx('ui');
 assert.equal(gains.length,0);
 audio.activate();
 const [music,fx]=gains;
 assert.equal(music.gain.value,0);
 assert.equal(fx.gain.value,.47);
 audio.sfx('hit');
 const count=sources.length;
 assert.ok(count>0);
 assert.equal(sources[0].output.output,fx);
 for(let i=0;i<100;i++)audio.sfx('hit');
 assert.equal(sources.length,count);
 ac.currentTime+=.1;
 audio.sfx('hit');
 assert.equal(sources.length,count*2);
 audio.playCoreSound('frost','ultimate');
 const cast=sources.at(-1);
 assert.equal(cast.output.output,fx);
 assert.deepEqual(cast.args,[.1,1.2,1.12]);
 prefs.sfxEnabled=false;
 audio.update();
 assert.equal(fx.gain.value,0);
 assert.ok(cast.stopAt<.15);
 audio.sfx('level');
 audio.playCoreSound('ember','skill');
 prefs.sfxEnabled=true;
 document.hidden=true;
 audio.update();
 audio.sfx('dash');
 assert.equal(sources.at(-1),cast);
 document.hidden=false;
 audio.update();
 for(const {id} of cores){
  const before=sources.length;
  audio.sfx(id==='nova'?'aether_beam':'shoot_'+id);
  assert.equal(sources.length-before,coreSounds[id].attack.length,id);
 }
 // All three cast phases still work when the sample atlas failed to load.
 const fallback=createGameAudio({preferences:()=>prefs,coreCue,sounds:null});
 fallback.activate();
 for(const {id} of cores){
  for(const action of ['skill','charge','ultimate']){
   const before=sources.length;
   const gainIndex=gains.length;
   fallback.playCoreSound(id,action);
   assert.equal(sources.length-before,coreSounds[id][action].length,id+' '+action);
   if(action==='charge'){
    fallback.stopCharge();
    assert.equal(gains[gainIndex].gain.value,0);
   }
  }
 }
 // Large bursts use the same clock as the output, including directional cues.
 for(const [id,{gap,layers}] of Object.entries(feedback)){
  const start=sources.length;
  for(let i=0;i<100;i++)audio.sfx(id,-2);
  assert.equal(sources.length-start,layers.length,id);
  for(const voice of sources.slice(start)){
   const level=voice.buffer?voice.output.output:voice.output;
   assert.equal(level.output.output,fx,id);
   assert.equal(level.output.pan.value,-.85,id);
   assert.ok(voice.stopAt>voice.args[0]&&voice.stopAt-voice.args[0]<1,id);
  }
  ac.currentTime+=gap+.001;
  audio.sfx(id);
  assert.equal(sources.length-start,2*layers.length,id);
  ac.currentTime+=gap+.001;
 }
 const before=sources.length;
 prefs.sfxVolume=0;
 fallback.update();
 fallback.playCoreSound('nature','charge');
 fallback.playCoreSound('nature','ultimate');
 fallback.sfx('shoot_nature');
 for(const id of Object.keys(feedback))fallback.sfx(id);
 assert.equal(sources.length,before);
});

test('unavailable audio does not prevent input or core actions',t=>{
 globalThis.document={hidden:false};
 globalThis.window={};
 t.after(()=>{delete globalThis.window;delete globalThis.document;});
 const audio=createGameAudio({preferences:()=>audioPreferences({}),coreCue});
 audio.activate();
 window.AudioContext=class {constructor(){throw new Error('Audio unavailable');}};
 audio.activate();
 audio.update();
 audio.playCoreSound('ember','ultimate');
 audio.sfx('damage');
});
