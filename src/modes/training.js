// The six chapter IDs double as stable save keys. Shared controls lead into
// three combat lessons with the selected core's actual abilities.
import {coreDetails} from '../data/coreGuide.js?v=13';

const courses={
 ember:{
  count:2,hp:24,pattern:'pair',attack:'Burn the pair',aim:'Let Burn finish a target as you move.',
  skill:'Keep nearby drones inside the burning ring.',ultimate:'Catch the whole formation in the flare.'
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

export function trainingChapters(id){
 const course=courses[id],guide=coreDetails[id];
 if(!Object.hasOwn(courses,id)||!guide)return [];
 const {count,hp,pattern,aim}=course;
 const cast=(action,title,key,hint,delay,goal=1)=>({
  id:action,title,key,hint,touch:'Tap '+(action==='skill'?'Skill':'Ultimate')+'. '+hint,delay,goal,pattern
 });
 return [
  {id:'move',title:'Reach the beacon',key:'WASD',hint:'Move into the gold ring.',touch:'Use the joystick to enter the gold ring.'},
  {id:'dash',title:'Dash once',key:'SPACE',hint:'Dash in your current or last direction.',touch:'Steer and tap Dash.'},
  {id:'attack',title:course.attack,key:'WASD',hint:aim,touch:aim,pattern,hp,goal:count},
  cast('skill',guide.skillName,'E',course.skill,id==='nova'?6.3:3.5,id==='nature'?2:1),
  cast('ultimate',guide.ultimateName,'Q',course.ultimate,course.ultTime||4),
  {id:'portal',title:'Enter a portal',key:'WASD',hint:'Fly into either portal.',touch:'Steer or tap a portal to fly there.'}
 ];
}

export const drills=trainingChapters('ember');

export function completedChapters(save,id){
 const recorded=save.trainingChapters?.[id];
 // In earlier saves only Ember had a course. A new clear with another
 // core must never retroactively grant Ember's six chapters.
 if(!save.trainingChapters&&save.trainingComplete&&id==='ember')return drills.map(t=>t.id);
 return drills.filter(t=>Array.isArray(recorded)&&recorded.includes(t.id)).map(t=>t.id);
}

export function completeChapter(save,id,chapter){
 if(!Object.hasOwn(courses,id)||!drills.some(d=>d.id===chapter))return false;
 const done=completedChapters(save,id);
 if(done.includes(chapter))return false;
 if(!save.trainingChapters)save.trainingChapters={ember:completedChapters(save,'ember')};
 save.trainingChapters[id]=[...done,chapter];
 if(done.length+1===drills.length)save.trainingComplete=true;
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

export function createDrill(index,coreId='ember'){
 const task=trainingChapters(coreId)[index];
 if(!task)throw new RangeError('Unknown training chapter');
 const goal=task.goal||1;
 let count=0,wait=null;
 return {
  ...task,index,goal,coreId,
  get count(){return count;},
  get done(){return count===goal;},
  record(action){
   if(action!==task.id||count>=goal)return false;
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
