// Original 16-bar arrangements. Each chord gives the bass and three upper
// voices in semitones from the world's root. Motifs index those voices plus
// the octave (0) and double octave (4). A dash leaves space for the echo.
const themes = [
 { // Ashen Reach - clipped, syncopated pulses
  bpm:128, root:73.42, lead:'triangle', bass:'triangle', decay:4.8, overtone:2.004,
  chords:[[0,15,19,26],[-4,12,19,24],[3,19,22,29],[-2,14,19,24],
          [0,15,22,26],[-4,12,19,27],[-2,14,17,24],[-5,14,19,25]],
  motifs:['2--3--1---2--0--','---1--2-4---3---','1--2--3---4--2--','0-----2-1--0----'],
  kicks:[0,6,10], backbeat:[4,12], offbeat:3
 },
 { // Cryo Archive - widely spaced glass tones over a half-time beat
  bpm:98, root:82.41, lead:'sine', bass:'sine', decay:7, overtone:3.003,
  chords:[[0,14,19,27],[-5,14,19,26],[-4,12,19,28],[-2,14,18,24],
          [0,15,19,26],[3,14,19,26],[-4,16,19,26],[-5,14,19,24]],
  motifs:['3-----2-----1---','----2---4-------','---3---2---1--2-','0-------1-----3-'],
  kicks:[0,11], backbeat:[8], offbeat:6
 },
 { // Verdant Ruin - bouncing plucks and displaced accents
  bpm:114, root:65.41, lead:'triangle', bass:'sine', decay:3.3, overtone:1.998,
  chords:[[0,15,19,26],[5,14,21,24],[-2,14,17,24],[3,15,22,26],
          [0,15,22,26],[5,17,21,24],[3,15,19,29],[-2,17,22,26]],
  motifs:['0-2--1--3--2--1-','--1--3-2--4---2-','2--3-4--1--3-2--','---2-1--0---1---'],
  kicks:[0,7,10], backbeat:[4,12], offbeat:5
 },
 { // Event Horizon - low pedal and close, unstable intervals
  bpm:144, root:69.30, lead:'triangle', bass:'triangle', decay:4.2, overtone:1.007,
  chords:[[0,13,19,27],[0,15,19,26],[-4,12,19,27],[-2,13,17,24],
          [0,15,19,25],[1,13,20,25],[-4,15,19,24],[-5,14,19,25]],
  motifs:['0--1--0-2-----1-','0---2--3--1-----','2--1--2-4--3--1-','0--2--0---1--0--'],
  kicks:[0,3,8,14], backbeat:[4,12], offbeat:2
 },
 { // Pale Terminus – long spaces between the two broken signals
  bpm:84,root:55,lead:'sine',bass:'triangle',decay:6.3,overtone:2.008,
  chords:[[0,12,19,25],[0,15,19,26],[-1,14,18,24],[0,12,17,22],
          [3,12,19,24],[1,13,20,24],[0,14,19,27],[-5,12,18,25]],
  motifs:['1--1-----3------','-----4--2----0--','2--2-----1----3-','0------2--------'],
  kicks:[0,7,11],backbeat:[8],offbeat:5
 }
];

const pitch = (root, semitones) => root * 2 ** (semitones / 12);

export function playStep(voice, world, step, when, mode){
 const theme=themes[world];
 const tick=15/theme.bpm, bar=Math.floor(step/16), beat=step%16;
 const [low,...upper]=theme.chords[bar%8];
 const bass=pitch(theme.root,low);
 const combat=mode==='combat'||mode==='boss', boss=mode==='boss';
 const note=(frequency,length,wave,level,pan=0,attack=.009,delay=0)=>
  voice(when+delay*tick,frequency,frequency,length*tick,wave,level,attack,pan);

 // Slow stereo pad continues through menus, room clears and dialogue.
 if(beat===0){
  upper.forEach((n,i)=>note(pitch(theme.root,n),19,'sine',.038,(i-1)*.56,2.4*tick));
  if(!combat)note(bass,19,'triangle',.046,0,1.5*tick);
 }
 const phrase=theme.motifs[(bar+(bar>=8?2:0))%4];
 const digit=phrase[beat];
 if(digit!=='-'&&(combat||beat%4===0||beat===6)){
  const tones=[low+12,...upper,low+24];
  const f=pitch(theme.root,tones[Number(digit)]);
  const pan=bar%2 ? .28 : -.28;
  note(f,theme.decay,theme.lead,.074,pan);
  note(f*theme.overtone,theme.decay*.72,'sine',.027,-pan);
  note(f,4,'sine',.023,-pan,.018,3);
 }
 if(!combat)return;

 if(beat===0||beat===8||beat===theme.offbeat||beat===14){
  const octave=beat===theme.offbeat||beat===14&&bar%2===1;
  note(bass*(octave?2:1),octave?2.4:5.6,theme.bass,octave ? .06 : .108);
 }
 if(theme.kicks.includes(beat)||boss&&beat%4===0){
  voice(when,156,42,.23,'sine',.16,.003);
  voice(when,1700,350,.044,'noise',.04);
 }
 if(theme.backbeat.includes(beat)){
  voice(when,250,145,.125,'triangle',.058);
  voice(when,4400,1200,.18,'noise',.096,.002,.12);
 }
 if(beat%4===2||boss&&beat%2===1){
  voice(when,8200,5800,beat===14 ? .115 : .061,'noise',beat%4===2 ? .047 : .028,.002,-.26);
 }
 // Open up the last eight bars. Bosses sustain a separate sixteenth-note
 // ostinato, so the encounter can intensify without losing the downbeat.
 if(boss&&beat%2===1){
  note(pitch(theme.root,upper[(beat>>1)%3]),1.65,'triangle',.047,beat%4===1?-.4:.4);
 }else if(bar>=8&&beat%8===5){
  note(pitch(theme.root,upper[bar%3]+12),4,'sine',.032,.43,.03);
 }
 if(bar%4===3&&(beat===15||boss&&beat===13))voice(when,260,94,.15,'triangle',.073);
}

export function musicMode(state,roomType){
 if(state==='playing')return roomType==='miniboss'||roomType==='finalboss'?'boss':'combat';
 return ['paused','cutscene','dead'].includes(state)?'quiet':'ambient';
}

// The timer only fills a short queue. The audio clock, independent of the
// frame rate, sets every note's start time. Skip missed ticks after a stall.
export function createSoundtrack(context,output,makeVoice,scene){
 let timer=null, track=null, voice, world, mode, nextTime, step;
 function retire(){
  if(track)track.gain.setTargetAtTime(0,context.currentTime,.045);
  track=voice=null;
 }
 function schedule(){
  if(context.state!=='running')return;
  const now=context.currentTime, live=scene();
  const index=themes[live.world]?live.world:0;
  if(!track||world!==index){
   retire();
   world=index;
   mode=null;
   track=context.createGain();
   track.gain.value=0;
   track.connect(output);
   voice=makeVoice(track);
   step=0;
   nextTime=now+.015;
  }
  const newMode=musicMode(live.state,live.roomType);
  if(mode!==newMode){
   mode=newMode;
   track.gain.setTargetAtTime(mode==='quiet' ? .32 : mode==='ambient' ? .8 : 1,now,.09);
  }
  const tick=15/themes[world].bpm;
  if(nextTime<now){
   const missed=Math.ceil((now-nextTime)/tick);
   step=(step+missed)%256;
   nextTime+=missed*tick;
  }
  while(nextTime<now+.15){
   playStep(voice,world,step,nextTime,mode);
   step=(step+1)%256;
   nextTime+=tick;
  }
 }
 return {
  start(){
   if(timer!==null)return;
   schedule();
   timer=setInterval(schedule,40);
  },
  stop(){
   if(timer!==null)clearInterval(timer);
   timer=null;
   retire();
  }
 };
}
