// AUDIO MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// Audio synthesis, sound effects, and procedural world music.

function getAudioContext(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}catch(e){return null}}

function ensureAudio(){return sfxEnabled?getAudioContext():null}

function musicTone(freq,when,duration,wave='square',volume=.045,detune=0){const ac=getAudioContext();if(!ac||!musicBus||!musicEnabled)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(freq,when);if(detune)o.detune.setValueAtTime(detune,when);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.012);g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(musicBus);o.start(when);o.stop(when+duration+.025)}catch(e){}}

function musicKick(when){const ac=getAudioContext();if(!ac||!musicBus||!musicEnabled)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(125,when);o.frequency.exponentialRampToValueAtTime(42,when+.11);g.gain.setValueAtTime(.08,when);g.gain.exponentialRampToValueAtTime(.0001,when+.13);o.connect(g);g.connect(musicBus);o.start(when);o.stop(when+.14)}catch(e){}}

function startMusic(){
 if(!musicEnabled)return;
 const ac=getAudioContext();if(!ac)return;
 if(!musicBus){musicBus=ac.createGain();musicBus.gain.value=musicVolume;musicBus.connect(ac.destination)}else musicBus.gain.setTargetAtTime(musicVolume,ac.currentTime,.04);
 const trackIndex=Math.max(0,Math.min(3,currentWorld<0?0:currentWorld));
 if(musicTimer&&musicTrackIndex===trackIndex)return;
 if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 musicTrackIndex=trackIndex;musicStep=0;
 // Four original, procedurally synthesized world themes. Each has its own tempo,
 // tonal palette, melody, bass movement, and percussion character.
 const tracks=[
  {name:'THE ABYSSAL FRONTIER',tempo:138,root:110,scale:[0,3,5,7,10,12,15,17],melody:[0,7,12,10,7,3,5,7,0,7,15,12,10,7,5,3],bass:[0,0,0,0,-5,-5,-5,-5,-3,-3,-3,-3,-7,-7,-7,-7],wave:'triangle',lead:'square',leadVol:.027,bassVol:.078,beat:4,drum:118},
  {name:'FROSTBOUND SILENCE',tempo:116,root:82.41,scale:[0,2,5,7,9,12,14,17],melody:[12,9,7,5,2,5,9,12,14,12,9,7,5,2,0,5],bass:[0,0,-3,-3,-5,-5,-3,-3,-7,-7,-5,-5,-3,-3,0,0],wave:'sine',lead:'triangle',leadVol:.031,bassVol:.065,beat:8,drum:92},
  {name:'NEON SUPERNOVA',tempo:156,root:98,scale:[0,2,4,7,9,12,14,16],melody:[0,4,7,12,9,7,4,2,0,7,12,16,14,12,9,4],bass:[0,0,0,7,-5,-5,-3,-3,-7,-7,-5,-5,-3,-3,0,0],wave:'sawtooth',lead:'square',leadVol:.022,bassVol:.07,beat:4,drum:145},
  {name:'THE VERDANT CIRCUIT',tempo:126,root:92.5,scale:[0,2,5,7,9,12,14,17],melody:[0,5,9,12,9,7,5,2,0,5,12,14,12,9,7,5],bass:[0,0,-5,-5,-3,-3,0,0,-7,-7,-5,-5,-3,-3,0,0],wave:'sine',lead:'triangle',leadVol:.03,bassVol:.073,beat:6,drum:108}
 ];
 const track=tracks[trackIndex],stepMs=60000/track.tempo/2;
 musicTimer=setInterval(()=>{
  if(!musicEnabled||!audioCtx||audioCtx.state!=='running')return;
  // If the player enters another world, switch to its soundtrack without restarting the app.
  const liveIndex=Math.max(0,Math.min(3,currentWorld<0?0:currentWorld));
  if(liveIndex!==musicTrackIndex){startMusic();return}
  const now=audioCtx.currentTime+.015,step=musicStep%16,semi=track.melody[step];
  musicTone(track.root*2*Math.pow(2/1,semi/12),now,stepMs/1000*.78,track.lead,track.leadVol);
  if(step%2===0){const b=track.bass[step];musicTone(track.root*Math.pow(2,b/12),now,stepMs/1000*1.45,track.wave,track.bassVol)}
  if(step%track.beat===0)musicKick(now);
  else if(step%4===2)musicTone(track.drum*9,now,.03,'square',trackIndex===2?.013:.008);
  if(step===7||step===15)musicTone(track.root*6,now,.05,'sine',.014,trackIndex===1?-8:5);
  musicStep=(musicStep+1)%16;
 },stepMs);
}

function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}if(musicBus&&audioCtx){musicBus.gain.setTargetAtTime(0,audioCtx.currentTime,.035)}}

function updateMusicVolume(){if(musicBus&&audioCtx&&musicEnabled)musicBus.gain.setTargetAtTime(musicVolume,audioCtx.currentTime,.04)}

// Keep browsing quiet and interruptible. Short previews and full casts use
// different envelopes on the same decoded samples, without per-cast decoding.
const activeCoreSounds = new Set();
function stopCoreSounds(){
 for(const {source,gain} of activeCoreSounds){
  const now=source.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0,now,.005);
  source.stop(now+.025);
 }
 activeCoreSounds.clear();
}

function playCoreSound(id, action){
 if(!sfxEnabled)return;
 const preview=action==='preview';
 const menu=preview||action==='deploy';
 const fallback=()=>{
  if(menu)return sfx('ui');
  sfx(id==='nova'&&action==='skill' ? 'aether_event_horizon' : 'ultimate');
 };
 const cue=coreCue(id);
 if(!cue||!coreMedia.sounds)return fallback();
 const ac=ensureAudio();
 if(!ac)return;
 try{
  if(menu)stopCoreSounds();
  const source=ac.createBufferSource(), gain=ac.createGain();
  const voice={source,gain};
  const now=ac.currentTime;
  const ultimate=action==='ultimate';
  const rate=preview ? 1.18 : ultimate ? .82 : 1;
  const duration=preview ? .54 : cue.duration;
  const end=now+duration/rate;
  const volume=preview ? .13 : ultimate ? .39 : .27;
  source.buffer=coreMedia.sounds;
  source.playbackRate.value=rate;
  gain.gain.setValueAtTime(volume,now);
  gain.gain.setValueAtTime(volume,end-(preview ? .12 : .04));
  gain.gain.linearRampToValueAtTime(0,end);
  source.connect(gain).connect(ac.destination);
  source.onended=()=>{
   activeCoreSounds.delete(voice);
   source.disconnect();
   gain.disconnect();
  };
  source.start(now,cue.offset,duration);
  activeCoreSounds.add(voice);
 }catch{
  fallback();
 }
}

function aetherLayer(ac,frequency,endFrequency,duration,wave,volume,delay=0){
 try{const now=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(frequency,now);o.frequency.exponentialRampToValueAtTime(Math.max(28,endFrequency),now+duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+duration+.02)}catch(e){}
}
function sfx(type){
 if(!sfxEnabled)return;
 const now=performance.now(),minGap=type==='shoot'?95:type==='hit'?35:type==='text'?28:type==='aether_beam'?115:type==='aether_black_sun_pulse'?720:type==='companion_ruin_fire'?420:type==='companion_ruin_hit'?110:type==='companion_solace_heal'?700:type==='companion_sanctuary'?2500:type==='companion_bastion_wave'?450:type==='companion_bastion_barrier'?2500:type==='companion_echo_pulse'?250:type==='companion_echo_burst'?650:0;
 if(minGap&&now-(sfxLast[type]||0)<minGap)return;sfxLast[type]=now;
 const ac=ensureAudio();if(!ac)return;
 // Companion effects use short, distinct layers with event-level throttling.
 if(type==='companion_ruin_fire'){aetherLayer(ac,760,310,.085,'sawtooth',.018);aetherLayer(ac,1450,680,.055,'triangle',.012,.012);return}
 if(type==='companion_ruin_hit'){aetherLayer(ac,330,95,.11,'sawtooth',.026);aetherLayer(ac,1050,420,.07,'triangle',.014,.012);return}
 if(type==='companion_execute'){aetherLayer(ac,620,42,.32,'sawtooth',.045);aetherLayer(ac,1180,180,.25,'triangle',.025,.025);aetherLayer(ac,90,34,.28,'sine',.045,.045);return}
 if(type==='companion_solace_heal'){aetherLayer(ac,660,990,.18,'sine',.024);aetherLayer(ac,990,1320,.2,'triangle',.014,.045);return}
 if(type==='companion_sanctuary'){aetherLayer(ac,220,660,.42,'sine',.04);aetherLayer(ac,440,880,.48,'triangle',.025,.06);aetherLayer(ac,1320,1760,.28,'sine',.012,.16);return}
 if(type==='companion_bastion_wave'){aetherLayer(ac,145,55,.2,'sine',.045);aetherLayer(ac,280,90,.16,'sawtooth',.02,.015);return}
 if(type==='companion_bastion_barrier'){aetherLayer(ac,180,420,.34,'sine',.035);aetherLayer(ac,520,1040,.3,'triangle',.022,.035);aetherLayer(ac,1250,760,.2,'sine',.012,.11);return}
 if(type==='companion_echo_pulse'){aetherLayer(ac,520,180,.18,'sine',.032);aetherLayer(ac,1040,520,.14,'triangle',.018,.025);return}
 if(type==='companion_echo_burst'){aetherLayer(ac,260,70,.42,'sine',.055);aetherLayer(ac,520,1040,.3,'triangle',.03,.035);aetherLayer(ac,1560,780,.24,'sine',.018,.09);return}
 // Aether gets layered, synthesized effects rather than one generic beep.
 if(type==='aether_beam'){aetherLayer(ac,980,260,.105,'sawtooth',.025);aetherLayer(ac,185,72,.09,'sine',.035,.012);aetherLayer(ac,1500,720,.045,'triangle',.012,.018);return}
 if(type==='aether_black_sun_start'){aetherLayer(ac,190,34,.9,'sine',.065);aetherLayer(ac,420,58,.72,'sawtooth',.025,.04);aetherLayer(ac,980,150,.62,'triangle',.018,.12);return}
 if(type==='aether_black_sun_pulse'){aetherLayer(ac,105,48,.42,'sine',.035);aetherLayer(ac,340,120,.34,'triangle',.016,.025);aetherLayer(ac,760,260,.22,'sawtooth',.009,.06);return}
 if(type==='aether_black_sun_collapse'){aetherLayer(ac,220,30,.78,'sine',.075);aetherLayer(ac,680,55,.56,'sawtooth',.035,.025);aetherLayer(ac,1250,180,.42,'triangle',.026,.055);aetherLayer(ac,90,38,.65,'square',.018,.08);return}
 if(type==='aether_event_horizon'){aetherLayer(ac,520,80,.42,'sine',.045);aetherLayer(ac,1150,240,.28,'triangle',.02,.035);return}
 const presets={shoot:[560,230,.055,'square',.035],shoot_ember:[260,105,.095,'sawtooth',.045],shoot_frost:[760,420,.085,'triangle',.04],shoot_nova:[920,130,.19,'sawtooth',.035],hit:[220,95,.075,'triangle',.045],kill:[390,690,.12,'sine',.055],xp:[720,1080,.09,'sine',.035],damage:[155,70,.16,'sawtooth',.055],ultimate:[120,520,.38,'sawtooth',.075],portal:[330,880,.22,'sine',.05],ui:[520,660,.045,'sine',.025],text:[840,520,.025,'square',.012],dash:[260,720,.1,'triangle',.04],level:[660,990,.16,'sine',.045]};
 const q=presets[type]||presets.ui;try{const osc=ac.createOscillator(),gain=ac.createGain();osc.type=q[3];osc.frequency.setValueAtTime(q[0],ac.currentTime);osc.frequency.exponentialRampToValueAtTime(Math.max(35,q[1]),ac.currentTime+q[2]);gain.gain.setValueAtTime(q[4],ac.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+q[2]);osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(ac.currentTime+q[2]+.01)}catch(e){}
}
