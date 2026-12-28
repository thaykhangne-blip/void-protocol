// AUDIO MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function savedVolume(value,fallback){
 if(typeof value==='string'&&value.trim())value=Number(value);
 return Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback;
}
let sfxEnabled=saveData.sfxEnabled!==false,musicEnabled=saveData.musicEnabled!==false;
let sfxVolume=savedVolume(saveData.sfxVolume,.8),musicVolume=savedVolume(saveData.musicVolume,.32);
let mixer=null;

function musicOn(){return musicEnabled&&musicVolume>0&&!document.hidden;}
function effectsOn(){return sfxEnabled&&sfxVolume>0&&!document.hidden;}

function readMusicScene(){
 const screen=state==='settings'?settingsReturn:state;
 return musicScene(screen,currentWorld,roomType,blackHole?.bossPhase,ultimateCinematic);
}

function createMixer(ac){
 const master=ac.createGain(),limiter=ac.createDynamicsCompressor();
 master.gain.value=1.6;
 limiter.threshold.value=-9;
 limiter.knee.value=10;
 limiter.ratio.value=6;
 limiter.release.value=.16;
 master.connect(limiter).connect(ac.destination);
 const effectsBus=ac.createGain(),musicBus=ac.createGain();
 effectsBus.connect(master);
 musicBus.connect(master);
 effectsBus.gain.value=sfxEnabled?sfxVolume:0;
 musicBus.gain.value=musicEnabled?musicVolume:0;
 const voice=createVoice(ac);
 const effects=createEffects(ac,voice,effectsBus);
 const score=createSoundtrack(ac,voice,musicBus,readMusicScene);
 return {ac,musicBus,effectsBus,effects,score};
}

// Called by player input, even with music disabled. An SFX-only player
// must be able to hear the first automatic shot after a touch or keypress.
function unlockAudio(){
 if(!musicOn()&&!effectsOn())return;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 try{
  if(!mixer||mixer.ac.state==='closed')mixer=createMixer(new AC());
  const {ac,score}=mixer;
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  if(musicOn())score.start();
 }catch{
  // Audio is optional on devices that can't open an output context.
 }
}

function applyAudioSettings(){
 unlockAudio();
 if(!mixer)return;
 const {ac,musicBus,effectsBus,score,effects}=mixer;
 musicBus.gain.setTargetAtTime(musicOn()?musicVolume:0,ac.currentTime,.02);
 effectsBus.gain.setTargetAtTime(effectsOn()?sfxVolume:0,ac.currentTime,.006);
 if(!musicOn())score.stop();
 if(!effectsOn()){
  effects.stop();
  stopCoreSounds();
 }
}

function sfx(type,sourceX){
 if(!mixer||!effectsOn())return;
 const pan=Number.isFinite(sourceX)&&player?Math.max(-.7,Math.min(.7,(sourceX-player.x)/(W*.6))):0;
 mixer.effects.play(type,pan);
}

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
 if(!mixer||!effectsOn())return;
 const preview=action==='preview';
 const menu=preview||action==='deploy';
 const fallback=()=>{
  if(menu)return sfx('ui');
  sfx(id==='nova'&&action==='skill' ? 'aether_event_horizon' : 'ultimate');
 };
 const cue=coreCue(id);
 if(!cue||!coreMedia.sounds)return fallback();
 const {ac,effectsBus}=mixer;
 try{
  if(menu)stopCoreSounds();
  if(action==='ultimate')sfx('ultimate');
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
  source.connect(gain).connect(effectsBus);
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
