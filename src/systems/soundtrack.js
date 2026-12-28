// Original score. Each harmony gives a bass offset and three upper voices
// in semitones from the tonic. Motifs span two bars, with entries in the
// form [sixteenth, pitch above the tonic, length in sixteenths].
const menu={
 bpm:84,root:65.406,lead:'glass',
 harmony:[[0,3,7,14],[-4,3,7,12],[-9,3,7,10],[-2,2,5,12],
          [-7,3,7,12],[-4,0,3,10],[-5,2,5,10],[0,2,7,12]],
 motifs:[
  [[0,7,5],[6,3,4],[12,2,3],[16,0,9],[26,7,4]],
  [[2,10,6],[10,7,3],[14,3,4],[20,5,8]],
  [[0,3,4],[6,7,4],[10,12,5],[18,10,3],[22,7,7]],
  [[2,5,5],[8,2,3],[12,-2,3],[16,0,10]]
 ],
 arp:[0,2,1,2,0,1,2,1]
};

const worlds=[
 { // Ashen Reach. Broken bass pulse and a call answered in a lower register.
  bpm:128,root:55,lead:'pulse',
  harmony:[[0,3,7,12],[-4,0,3,7],[-2,2,5,10],[-5,0,3,8],
           [0,3,7,14],[3,3,7,10],[-4,0,3,7],[-2,2,5,12]],
  motifs:[
   [[0,0,3],[3,7,3],[8,10,4],[14,7,2],[18,3,5],[26,0,4]],
   [[0,2,3],[6,5,3],[9,10,3],[14,12,5],[22,8,3],[26,3,4]],
   [[0,7,6],[7,10,2],[10,12,4],[16,15,4],[22,10,3],[27,7,3]],
   [[0,3,5],[6,0,4],[12,-5,3],[16,-2,6],[25,2,3],[29,7,2]]
  ],
  arp:[0,1,2,1,0,2,1,2],kick:[0,6,10],bass:[0,3,6,10,14]
 },
 { // Cryo Archive. Widely spaced chimes over a half-time backbeat.
  bpm:106,root:73.416,lead:'glass',
  harmony:[[0,2,7,12],[-5,0,4,7],[-2,2,5,9],[-7,0,5,12],
           [-9,3,7,14],[-2,2,5,12],[-5,0,4,7],[0,2,7,12]],
  motifs:[
   [[2,14,5],[9,7,4],[15,12,7],[24,4,4]],
   [[0,9,6],[8,5,3],[12,2,3],[18,0,8]],
   [[0,3,4],[6,7,5],[13,14,5],[22,12,4],[28,5,3]],
   [[2,4,4],[8,0,5],[14,-5,3],[20,2,6],[28,7,3]]
  ],
  arp:[2,1,0,1,2,0,1,0],kick:[0,7,12],bass:[0,7,12],halfTime:true
 },
 { // Verdant Ruin. Syncopated mallets and a lilting bass line.
  bpm:118,root:65.406,lead:'pluck',
  harmony:[[0,3,7,10],[-7,0,5,9],[-2,2,5,12],[3,3,7,10],
           [-7,0,5,9],[0,3,7,14],[-2,2,5,9],[-5,2,5,12]],
  motifs:[
   [[0,3,3],[5,7,2],[8,10,3],[11,7,3],[17,9,4],[22,5,3],[27,0,3]],
   [[2,2,3],[7,5,3],[10,12,3],[16,10,5],[23,7,3],[26,3,4]],
   [[0,5,4],[6,9,2],[9,12,4],[14,15,3],[19,14,3],[24,7,6]],
   [[0,9,3],[5,5,3],[8,2,3],[14,-2,3],[19,0,4],[26,-5,4]]
  ],
  arp:[0,2,1,0,1,2,0,1],kick:[0,5,10],bass:[0,5,8,11,14],swing:.15
 },
 { // Event Horizon. Tight, uneven groups of three against a straight snare.
  bpm:146,root:61.735,lead:'triangle',
  harmony:[[0,3,7,12],[1,1,5,8],[0,3,7,10],[-5,2,5,12],
           [-4,0,3,7],[1,1,5,12],[-2,2,5,10],[-5,2,7,11]],
  motifs:[
   [[0,12,3],[3,7,3],[6,3,4],[12,0,3],[16,1,6],[25,8,4]],
   [[0,7,3],[3,3,3],[6,0,4],[12,-2,3],[16,2,6],[24,5,3],[29,7,2]],
   [[0,12,5],[6,15,3],[12,19,3],[16,17,4],[22,13,4],[28,8,3]],
   [[0,10,5],[6,5,3],[9,2,4],[16,-1,8],[28,7,3]]
  ],
  arp:[2,1,0,2,0,1,2,0],kick:[0,3,8,11],bass:[0,3,6,8,11,14]
 }
];

const menuStates=new Set(['start','credits','worldselect','codex','voidShop','storyarchive',
 'companion-inventory','voidweapon-codex','companion-codex','tutorialcomplete']);

// Keep the current harmony running through portals, upgrade screens and pause.
export function musicScene(state,world,roomType,phase,cinematic){
 const title=menuStates.has(state);
 const playing=state==='playing';
 const boss=playing&&world>=0&&(roomType==='miniboss'||roomType==='finalboss');
 let intensity=playing&&world>=0?1:0;
 if(boss)intensity=phase===2?3:2;
 let level=title ? .86 : playing ? 1 : .68;
 if(state==='cutscene'||state==='paused'||state==='dead'||cinematic)level=.36;
 return {track:title||world<0?menu:worlds[world]||worlds[0],intensity,level};
}

function createPart(ac,voice,output,track){
 const bus=ac.createGain(), keys=ac.createGain();
 bus.connect(output);
 keys.connect(bus);
 const step=15/track.bpm;
 // Two diminishing echoes on just the melody. No feedback loop to keep a
 // retired track alive after its last scheduled source has finished.
 for(const beats of [3,6]){
  const delay=ac.createDelay(2),tap=ac.createGain();
  delay.delayTime.value=step*beats;
  tap.gain.value=beats===3 ? .27 : .11;
  keys.connect(delay).connect(tap).connect(bus);
 }
 const hz=offset=>track.root*2**(offset/12);
 function play(index,when,intensity){
  const bar=Math.floor(index/16)%32, slot=index%16;
  const section=Math.floor(bar/8);
  const [bass,...chord]=track.harmony[bar%8];
  const boss=intensity>=2;
  const time=when+(slot%2?(track.swing||0)*step:0);
  if(slot===0){
   chord.forEach((note,i)=>{
    const pitch=hz(24+note);
    voice(bus,time,'pad',pitch,pitch*(i===0 ? .997 : 1.003),step*21,.034,step*1.6,(i-1)*.55,step*11);
   });
   if(!intensity)voice(bus,time,'sine',hz(bass),hz(bass),step*18,.067,.08,0,step*9);
  }

  // The second pass leaves space for the arpeggio. On the last pass the
  // tune drops an octave, then gives way to the opening phrase again.
  const phrase=track.motifs[Math.floor(bar/2)%4];
  const position=slot+(bar%2)*16;
  if(section!==1||position>=16||boss){
   for(const [start,note,length] of phrase){
    if(position!==start)continue;
    const pitch=hz((section===3?24:36)+note);
    voice(keys,time,track.lead,pitch,pitch,step*(length+1.4),.059,.012,.14,step*length*.45);
   }
  }
  if(slot%2===0&&(boss||section===1||slot%4===2)){
   const key=track.arp[slot/2];
   const upper=(bar%2&&key===0)||section===2;
   const pitch=hz((upper?36:24)+chord[key]);
   voice(bus,time,'pluck',pitch,pitch,step*3.6,.029,.006,slot%4?.4:-.4);
  }
  if(!intensity)return;

  if(track.bass.includes(slot)||(boss&&slot%4===2)){
   const pitch=hz(bass+(slot===14||slot===11?12:0));
   voice(bus,time,'pulse',pitch,pitch,step*3.1,.093,.006,0,step*.78);
  }
  if(track.kick.includes(slot)||(boss&&slot%4===0)){
   voice(bus,time,'sine',153,42,.21,.19,.002);
   voice(bus,time,'noise',3300,450,.046,.062,.002);
  }
  const backbeat=track.halfTime&&!boss?slot===8:slot%8===4;
  if(backbeat||(boss&&bar%4===3&&slot>=14)){
   voice(bus,time,'triangle',210,124,.13,.069,.003);
   voice(bus,time,'noise',5100,1300,.21,.099,.003,-.13);
  }
  if(slot%2===0||intensity===3||(bar%4===3&&slot>11)){
   const open=slot%8===6;
   voice(bus,time,'noise',9400,6200,open ? .13 : .06,open ? .042 : .024,.002,.32);
  }
  if(boss&&slot%2===1){
   const pitch=hz(12+bass+(slot%4===1?0:7));
   voice(bus,time,'pulse',pitch,pitch,step*1.4,.048,.004,-.22);
  }
 }
 return {bus,step,play};
}

export function createSoundtrack(ac,voice,output,readScene){
 let timer=null,part,track,index,next,level;
 function retire(){
  if(part)part.bus.gain.setTargetAtTime(0,ac.currentTime,.065);
  part=track=null;
 }
 function tick(){
  if(ac.state!=='running')return;
  const scene=readScene(),now=ac.currentTime;
  if(scene.track!==track){
   retire();
   track=scene.track;
   part=createPart(ac,voice,output,track);
   part.bus.gain.value=0;
   level=null;
   index=0;
   next=now+.018;
  }
  if(level!==scene.level){
   level=scene.level;
   part.bus.gain.setTargetAtTime(level,now,.09);
  }
  // Schedule on the audio clock. Skip elapsed steps after a stalled frame
  // instead of playing an entire backlog of drums at once.
  if(next<now){
   const skipped=Math.ceil((now-next)/part.step);
   next+=skipped*part.step;
   index+=skipped;
  }
  while(next<now+.15){
   part.play(index++,next,scene.intensity);
   next+=part.step;
  }
 }
 return {
  start(){
   if(timer!==null)return;
   tick();
   timer=setInterval(tick,50);
  },
  stop(){
   clearInterval(timer);
   timer=null;
   retire();
  }
 };
}
