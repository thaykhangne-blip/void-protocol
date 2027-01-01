import {paintSpeaker} from '../render/comms.js?v=1';

// Render whole lines immediately so a pilot can glance away and back.
// Only the pixel display repaints while the speaker is talking.
export function createBanterHud(panel){
 const name=panel.querySelector('b'),text=panel.querySelector('span');
 const avatar=panel.querySelector('.story-speaker-avatar');
 const g=avatar.querySelector('canvas').getContext('2d');
 let current,frame;
 return (call,reduced)=>{
  if(!call){
   if(!panel.hidden)panel.hidden=true;
   current=null;
   return;
  }
  const {line,elapsed}=call;
  if(current!==line){
   current=line;
   frame=-1;
   panel.dataset.speaker=line.speaker;
   panel.dataset.event=call.kind;
   avatar.dataset.expression=line.expression;
   name.textContent=line.speaker;
   text.textContent=line.text;
   panel.hidden=false;
  }
  const next=reduced||elapsed>Math.min(2.2,.55+line.text.length*.042)?0:1+Math.floor(elapsed*10);
  if(next!==frame){
   frame=next;
   paintSpeaker(g,line,frame);
  }
 };
}
