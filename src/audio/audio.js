import {feedback} from './feedback.js';
import {coreSounds} from './coreSounds.js?v=2';
import {createSoundtrack} from './soundtrack.js?v=2';

// Each layer is [start Hz, end Hz, seconds, waveform, peak, optional delay].
// Noise sweeps move a bandpass filter over a single shared buffer.
const effects={
 crystal_spawn:[[1175,1175,.25,'sine',.034,.053],[1760,1760,.3,'sine',.02,.094]],
 crystal_strike:[[1480,740,.15,'triangle',.027],[2220,1110,.19,'sine',.016,.024]],
 finale_land:[[587,587,.44,'triangle',.047],[880,880,.45,'sine',.039,.055],[1318,1318,.55,'sine',.032,.11]],
 hit:[[250,88,.094,'triangle',.046],[2900,740,.055,'noise',.076]],
 crit:[[360,110,.145,'triangle',.068],[5400,1600,.086,'noise',.096],[1320,920,.144,'sine',.038,.012]],
 kill:[[350,66,.24,'triangle',.065],[1900,310,.21,'noise',.105],[710,990,.145,'sine',.025,.034]],
 xp:[[880,1175,.12,'sine',.029],[1760,2349,.075,'sine',.009]],
 damage:[[169,56,.32,'sawtooth',.063],[115,39,.38,'sine',.103],[1500,240,.18,'noise',.14]],
 shield:[[410,270,.18,'triangle',.06],[820,540,.21,'sine',.04],[2400,1200,.14,'noise',.07]],
 ultimate:[[120,520,.38,'triangle',.075],[1800,460,.38,'noise',.123],[132,48,.42,'sine',.073,.06]],
 ready:[[659,659,.26,'sine',.062],[988,988,.34,'triangle',.052,.092],[1318,1318,.38,'sine',.027,.14]],
 portal:[[198,594,.52,'sine',.062],[396,1188,.45,'triangle',.03,.042],[550,3900,.58,'noise',.092]],
 ui:[[610,815,.078,'sine',.045],[1220,1630,.046,'sine',.013]],
 text:[[790,550,.038,'triangle',.016]],
 dash:[[185,740,.165,'triangle',.041],[420,4200,.23,'noise',.176],[1680,440,.17,'noise',.088,.068]],
 level:[[523,523,.32,'triangle',.056],[659,659,.33,'sine',.053,.07],[988,988,.5,'sine',.054,.14]],
 clear:[[176,44,.65,'sine',.111],[2200,170,.72,'noise',.164],[392,392,.53,'triangle',.063,.14],[587,587,.62,'sine',.055,.26],[784,784,.77,'sine',.045,.38]],
 defeat:[[220,165,.62,'triangle',.083],[165,110,.8,'sine',.089,.24],[110,41,1.1,'triangle',.094,.52],[990,130,.94,'noise',.121]],
 companion_ruin_fire:[[760,310,.085,'sawtooth',.018],[1450,680,.055,'triangle',.012,.012]],
 companion_ruin_hit:[[330,95,.11,'sawtooth',.026],[1050,420,.07,'triangle',.014,.012]],
 companion_execute:[[620,42,.32,'sawtooth',.045],[1180,180,.25,'triangle',.025,.025],[90,34,.28,'sine',.045,.045]],
 companion_solace_heal:[[660,990,.18,'sine',.024],[990,1320,.2,'triangle',.014,.045]],
 companion_sanctuary:[[220,660,.42,'sine',.04],[440,880,.48,'triangle',.025,.06],[1320,1760,.28,'sine',.012,.16]],
 companion_bastion_wave:[[145,55,.2,'sine',.045],[280,90,.16,'sawtooth',.02,.015]],
 companion_bastion_barrier:[[180,420,.34,'sine',.035],[520,1040,.3,'triangle',.022,.035],[1250,760,.2,'sine',.012,.11]],
 companion_siren_signal:[[470,1180,.14,'sine',.022],[1430,780,.13,'triangle',.01,.09]],
 companion_siren_rift:[[170,42,.46,'sine',.047],[90,580,.25,'triangle',.026],[1310,220,.31,'sine',.018,.15]],
 companion_echo_pulse:[[520,180,.18,'sine',.032],[1040,520,.14,'triangle',.018,.025]],
 companion_echo_burst:[[260,70,.42,'sine',.055],[520,1040,.3,'triangle',.03,.035],[1560,780,.24,'sine',.018,.09]],
 aether_black_sun_start:[[190,34,.9,'sine',.065],[420,58,.72,'sawtooth',.025,.04],[980,150,.62,'triangle',.018,.12]],
 aether_black_sun_pulse:[[105,48,.42,'sine',.035],[340,120,.34,'triangle',.016,.025],[760,260,.22,'sawtooth',.009,.06]],
 aether_black_sun_collapse:[[220,30,.78,'sine',.075],[680,55,.56,'sawtooth',.035,.025],[1250,180,.42,'triangle',.026,.055],[90,38,.65,'square',.018,.08]],
};

// Limit bursts of simultaneous hits, pickups and repeated passive effects.
const gaps={
 crystal_spawn:.15,crystal_strike:.11,finale_land:.45,
 hit:.085,crit:.12,kill:.09,xp:.12,damage:.18,shield:.15,ui:.044,text:.052,ultimate:.15,portal:.13,clear:.5,defeat:.5,
 aether_beam:.115,aether_black_sun_pulse:.72,
 companion_ruin_fire:.42,companion_ruin_hit:.11,companion_solace_heal:.7,companion_sanctuary:2.5,
 companion_siren_signal:.4,companion_siren_rift:1,
 companion_bastion_wave:.45,companion_bastion_barrier:2.5,companion_echo_pulse:.25,companion_echo_burst:.65
};

export function audioPreferences(save){
 function volume(value,fallback){
  return value!=null&&Number.isFinite(Number(value))?Math.max(0,Math.min(1,Number(value))):fallback;
 }
 return {
  sfxEnabled:save.sfxEnabled!==false, sfxVolume:volume(save.sfxVolume,.8),
  musicEnabled:save.musicEnabled!==false, musicVolume:volume(save.musicVolume,.32)
 };
}

function createVoices(ac){
 let noise;
 function noiseSource(){
  if(!noise){
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  const source=ac.createBufferSource();
  source.buffer=noise;
  return source;
 }
 return output=>function voice(when,from,to,duration,wave,peak,attack=.004,pan=0){
  const filtered=wave==='noise';
  const source=filtered?noiseSource():ac.createOscillator();
  const tone=filtered?ac.createBiquadFilter():source;
  if(filtered){
   tone.type='bandpass';
   source.connect(tone);
  }else tone.type=wave;
  const end=when+duration;
  tone.frequency.setValueAtTime(from,when);
  if(from!==to)tone.frequency.exponentialRampToValueAtTime(to,end);
  const gain=ac.createGain();
  gain.gain.setValueAtTime(0,when);
  gain.gain.linearRampToValueAtTime(peak,when+attack);
  // Sustain the slow pads, let short plucks and impacts decay immediately.
  if(attack>.1&&attack<duration*.71)gain.gain.linearRampToValueAtTime(peak*.66,when+duration*.71);
  gain.gain.exponentialRampToValueAtTime(.0001,end);
  tone.connect(gain);
  if(pan&&ac.createStereoPanner){
   const stereo=ac.createStereoPanner();
   stereo.pan.value=Math.max(-.85,Math.min(.85,pan));
   gain.connect(stereo).connect(output);
  }else gain.connect(output);
  source.start(when);
  source.stop(end+.005);
 };
}

function createMixer(ac,scene){
 const master=ac.createDynamicsCompressor();
 master.threshold.value=-9;
 master.knee.value=6;
 master.ratio.value=8;
 master.attack.value=.003;
 master.release.value=.16;
 master.connect(ac.destination);
 const music=ac.createGain(), fx=ac.createGain();
 // Lift the deliberately low individual voice levels before peak control.
 const mix=ac.createGain();
 mix.gain.value=2.25;
 music.connect(mix);
 fx.connect(mix);
 mix.connect(master);
 music.gain.value=fx.gain.value=0;
 const voices=createVoices(ac);
 const soundtrack=createSoundtrack(ac,music,voices,scene);
 const play=voices(fx), last=new Map(), samples=new Set();
 let charge=null;
 function stopCharge(){
  if(!charge)return;
  charge.gain.setTargetAtTime(0,ac.currentTime,.008);
  charge=null;
 }

 function stopSamples(){
  for(const {source,gain} of samples){
   if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(ac.currentTime);
   else gain.gain.cancelScheduledValues(ac.currentTime);
   gain.gain.setTargetAtTime(0,ac.currentTime,.005);
   source.stop(ac.currentTime+.025);
  }
  samples.clear();
 }
 function update(settings,hidden){
  const musicLevel=!hidden&&settings.musicEnabled?settings.musicVolume:0;
  const fxLevel=!hidden&&settings.sfxEnabled?settings.sfxVolume:0;
  music.gain.setTargetAtTime(musicLevel,ac.currentTime,.02);
  fx.gain.setTargetAtTime(fxLevel,ac.currentTime,.008);
  if(musicLevel)soundtrack.start();
  else soundtrack.stop();
  if(!fxLevel){
   stopCharge();
   stopSamples();
   last.clear();
  }
 }
 function layers(notes,output=play,pitch=1,pan=0){
  const now=ac.currentTime;
  for(const [from,to,duration,wave,peak,delay=0,attack=.004,offset=0] of notes){
   output(now+delay,from*pitch,to*pitch,duration,wave,peak,attack,pan+offset);
  }
 }
 function cast(id,action){
  const notes=coreSounds[id]?.[action];
  if(!notes)return;
  if(action==='charge'){
   stopCharge();
   charge=ac.createGain();
   charge.connect(fx);
   layers(notes,voices(charge));
  }else layers(notes);
 }
 function effect(type,pan){
  const shot=type.startsWith('shoot_');
  const coreId=shot?type.slice(6):type==='aether_beam'?'nova':null;
  const cue=feedback[type];
  const notes=coreId?coreSounds[coreId]?.attack:cue?.layers??effects[type];
  if(!notes)return;
  const now=ac.currentTime;
  const gap=shot ? .09 : cue?.gap??gaps[type];
  if(gap&&now-(last.get(type)??-Infinity)<gap)return;
  last.set(type,now);
  const vary=shot||type==='hit'||type==='kill'||type==='xp';
  const pitch=vary ? .97+Math.random()*.06 : 1;
  layers(notes,play,pitch,pan);
 }
 function sample(buffer,cue,action){
  const preview=action==='preview', ultimate=action==='ultimate';
  if(preview||action==='deploy')stopSamples();
  const source=ac.createBufferSource(), gain=ac.createGain();
  const voice={source,gain};
  const rate=preview ? 1.18 : ultimate ? .82 : 1;
  const duration=preview ? .54 : cue.duration;
  const now=ac.currentTime, end=now+duration/rate;
  const volume=preview ? .13 : ultimate ? .24 : action==='skill' ? .16 : .27;
  source.buffer=buffer;
  source.playbackRate.value=rate;
  gain.gain.setValueAtTime(volume,now);
  gain.gain.setValueAtTime(volume,end-(preview ? .12 : .04));
  gain.gain.linearRampToValueAtTime(0,end);
  source.connect(gain).connect(fx);
  source.onended=()=>{
   samples.delete(voice);
   source.disconnect();
   gain.disconnect();
  };
  source.start(now,cue.offset,duration);
  samples.add(voice);
 }
 return {update,effect,sample,cast,stopCharge};
}

// Only a gesture creates the output context. Settings and visibility changes
// can silence both buses even while an ability sample is still playing.
export function createGameAudio({sounds,coreCue,scene,preferences}){
 let ac, mixer;
 function update(){
  mixer?.update(preferences(),document.hidden);
 }
 function activate(){
  if(document.hidden)return;
  const {musicEnabled,sfxEnabled}=preferences();
  if(!musicEnabled&&!sfxEnabled)return;
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  try{
   if(!mixer){
    ac=new Context();
    mixer=createMixer(ac,scene);
    update();
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  }catch{
   // Audio may be unavailable in a restricted browser.
  }
 }
 function canPlay(){
  const {sfxEnabled,sfxVolume}=preferences();
  return mixer&&sfxEnabled&&sfxVolume>0&&!document.hidden;
 }
 function sfx(type,pan=0){
  if(canPlay())mixer.effect(type,pan);
 }
 function playCoreSound(id,action){
  if(!canPlay())return;
  const menu=action==='preview'||action==='deploy';
  if(!menu)mixer.cast(id,action);
  if(action==='charge')return;
  const cue=coreCue(id);
  if(cue&&sounds){
   try{
    mixer.sample(sounds,cue,action);
    return;
   }catch{
    // The synthesized cast is complete without the extra sample layer.
   }
  }
  if(menu)sfx('ui');
 }
 return {activate,update,sfx,playCoreSound,stopCharge:()=>mixer?.stopCharge()};
}
