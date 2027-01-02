import {coreDetails} from '../data/coreGuide.js?v=27';

const courses={
 ember:{
  count:2,hp:24,pattern:'pair',attack:'Burn the pair',aim:'Let Burn finish a target as you move.',
  skill:'Keep nearby drones inside the burning ring.',ultimate:'Catch the whole formation in the flare.'
 },
 corvus:{
  count:2,hp:32,pattern:'arc',attack:'Reaping Crescent',aim:'Hit your target for full damage and others for 75%. Brand both. Land the third hit at the edge to earn a viper.',
  skill:'Time Serpent’s Veil to counter a practice strike.',ultimate:'Brand the group, then send vipers to trigger Retribution.',ultTime:8.8
 },
 frost:{
  count:1,hp:88,pattern:'arc',attack:'Stack Chill',aim:'Land five hits to freeze the drone.',
  skill:'Fire empowered arrows into the group.',ultimate:'Freeze the group and watch for the final blast.',ultTime:8.7
 },
 flash:{
  count:3,hp:15,pattern:'chain',attack:'Chain three drones',aim:'Strike the cluster to chain lightning.',
  skill:'Link three targets with Static Shock.',ultimate:'Stay in range as lightning jumps between drones.'
 },
 nature:{
  count:2,hp:30,pattern:'pair',attack:'Root the scouts',aim:'Root approaching drones to stop them.',
  skill:'Deploy support, then an attack drone.',ultimate:'Hit the rooted targets for bonus damage.'
 },
 elemental:{
  count:4,hp:20,pattern:'cluster',attack:'Spread the marks',aim:'Hit the pack with elemental splash.',
  skill:'Fire empowered cubes through the pack.',ultimate:'Watch a mini-core join the fight.'
 },
 vengeance:{
  count:3,hp:29,pattern:'line',attack:'Pierce the line',aim:'Line up the drones to spread Bleed.',
  skill:'Trade HP for a Blood Shield.',ultimate:'Start at half HP to gain a larger shield.'
 },
 remielle:{
  count:1,hp:76,pattern:'arc',attack:'Trigger Lumox',aim:'Stack four Lumine hits on one target.',
  skill:'Strafe while light strikes hit the pack.',ultimate:'Spend three stored Void Bursts.'
 },
 nova:{
  count:3,hp:32,pattern:'line',attack:'Pierce with Rend',aim:'Aim through the line with paired beams.',
  skill:'Trap the group. Cast again to launch.',ultimate:'Pull drones in. Cast again to collapse.',ultTime:10.8
 }
};

// Basic Training owns the common controls. Core courses start in combat.
export const drills=[
 {id:'move',title:'Movement',key:'WASD',hint:'Move into the gold ring.',touch:'Use the joystick to enter the gold ring.'},
 {id:'dash',title:'Dash',key:'SPACE',hint:'Dash in your current or last direction.',touch:'Steer and tap Dash.'},
 {id:'attack',title:'Basic attacks',key:'AUTO',hint:'Stay near both drones to fire automatically.',touch:'Move close to both drones to fire automatically.',pattern:'pair',hp:16,goal:2},
 {id:'skill',title:'Core skill',key:'E',hint:'Use your skill to gain the last 15 energy.',touch:'Tap Skill to gain the last 15 energy.',delay:2,pattern:'pair'},
 {id:'ultimate',title:'Ultimate',key:'Q',hint:'Spend 100 energy to cast your ultimate.',touch:'Tap Ultimate to spend 100 energy.',delay:2,pattern:'pair'},
 {id:'portal',title:'Room portals',key:'WASD',hint:'Fly into either portal to leave the room.',touch:'Steer or tap a portal to fly there.'}
];

// Each step advances on a successful cast, including both Nature charges.
// The same prompts drive the lesson list, keyboard hints and touch controls.
const combos={
 ember:['Firestorm','Ignite the pack with your ring.','Detonate Solar Flare at close range.'],
 corvus:['Remember the wound','Counter a training strike to gather vipers.','Use Nevermore on branded enemies.'],
 frost:['Frozen volley','Freeze the group with Snowstorm.','Fire empowered arrows into the storm.'],
 flash:['Storm circuit','Stun the cluster with Static Shock.','Chain Thunderfield through the pack.'],
 nature:['Drone squad','Deploy the support drone.','Deploy the attack drone.','Boost both drones with Overdrive.'],
 elemental:['Twin elements','Summon a mini-core.','Fire empowered cubes alongside it.'],
 vengeance:['Blood pact','Trade HP for a shield.','Convert missing HP into extra shielding.'],
 remielle:['Daybreak burst','Activate Prism Flight.','Spend your stored bursts during flight.'],
 nova:['Gravity trap','Gather the drones in Event Horizon.','Pull the trapped drones into Black Sun.']
};

function coreCourse(id){
 const {count,hp,pattern,aim,attack,skill,ultimate,ultTime}=courses[id];
 const guide=coreDetails[id];
 const cast=(action,hint,delay,goal=1)=>{
  const isSkill=action==='skill';
  return {id:action,title:isSkill?guide.skillName:guide.ultimateName,key:isSkill?'E':'Q',
   hint,touch:'Tap '+(isSkill?'Skill':'Ultimate')+'. '+hint,delay,goal,pattern};
 };
 const [title,...prompts]=combos[id];
 const actions=id==='nature'?['skill','skill','ultimate']:
  id==='frost'||id==='elemental'?['ultimate','skill']:['skill','ultimate'];
 const sequence=actions.map((action,i)=>cast(action,prompts[i]));
 const hint=sequence.map(step=>step.title).join(' → ');
 return [
  {id:'attack',title:attack,key:'AUTO',hint:aim,touch:aim,pattern,hp,goal:count},
  cast('skill',skill,id==='nova'?6.3:3.5,id==='nature'?2:1),
  cast('ultimate',ultimate,ultTime||4),
  {id:'combo',title,hint,touch:hint,sequence,goal:sequence.length,pattern,delay:4}
 ];
}

const chapters=new Map([['basic',drills],...Object.keys(courses).map(id=>[id,coreCourse(id)])]);

export function trainingChapters(id){
 return chapters.get(id)||[];
}

export function completedChapters(save,id){
 const records=save.trainingChapters;
 // Before chapter selection a full clear meant the original Ember course.
 const legacy=!records&&save.trainingComplete&&(id==='basic'||id==='ember');
 // In 0.8.17 each pilot had the same six controls. Count shared lessons
 // once, then keep the three combat lessons on their original pilot.
 const oldBasic=id==='basic'&&records&&!Object.hasOwn(records,'basic');
 const done=oldBasic?Object.keys(courses).flatMap(key=>records[key]||[]):records?.[id];
 return trainingChapters(id).filter(t=>legacy?t.id!=='combo':
  Array.isArray(done)&&done.includes(t.id)).map(t=>t.id);
}

export function completeChapter(save,id,chapter){
 if(!trainingChapters(id).some(d=>d.id===chapter))return false;
 const done=completedChapters(save,id);
 if(done.includes(chapter))return false;
 if(!save.trainingChapters?.basic){
  // Snapshot the old controls before writing the first new course result.
  const migrated={basic:completedChapters(save,'basic')};
  for(const key of Object.keys(courses)){
   const progress=completedChapters(save,key);
   if(progress.length)migrated[key]=progress;
  }
  save.trainingChapters=migrated;
 }
 save.trainingChapters[id]=[...done,chapter];
 if(save.trainingChapters.basic.length===drills.length)save.trainingComplete=true;
 return true;
}

export function trainingTargets(task){
 const attack=task.id==='attack';
 const count=attack?task.goal:task.pattern==='cluster'?5:3;
 return Array.from({length:count},(_,i)=>{
  const t=count===1?0:i/(count-1)-.5;
  let angle=-.25+t*1.6,r=1;
  if(task.pattern==='line'){r=.77+t*.68;angle=-.18;}
  if(task.pattern==='pair')angle=i*2*Math.PI/count-.28;
  if(task.pattern==='cluster'){angle=t*.84;r=i%2?.72:1;}
  if(task.pattern==='chain')angle=t*1.12;
  return {x:Math.cos(angle)*r,y:Math.sin(angle)*r};
 });
}

export function createDrill(index,courseId='basic'){
 const course=trainingChapters(courseId);
 const task=course[index];
 if(!task)throw new RangeError('Unknown training chapter');
 const goal=task.goal||1;
 let count=0,wait=null;
 return {
  ...task,index,goal,courseId,total:course.length,coreId:courseId==='basic'?'ember':courseId,
  get cue(){return task.sequence?.[Math.min(count,goal-1)]||task;},
  get action(){return this.cue.id;},
  get count(){return count;},
  get done(){return count===goal;},
  record(action){
   if(action!==this.action||count>=goal)return false;
   count++;
   if(count===goal)wait=task.delay||.85;
   return true;
  },
  advance(dt){
   if(wait===null)return false;
   wait-=dt;
   if(wait>0)return false;
   wait=null;
   return true;
  }
 };
}
