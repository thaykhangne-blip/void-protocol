// Training is a sequence of verified actions. No timeout or number of kills
// can stand in for a control the pilot hasn't used yet.
export const drills=[
 {id:'move',title:'Reach the beacon',key:'WASD',hint:'Move into the gold ring.',touch:'Use the joystick to enter the gold ring.'},
 {id:'dash',title:'Dash once',key:'SPACE',hint:'Dash in your last direction.',touch:'Tap Dash to surge forward.'},
 {id:'attack',title:'Destroy two drones',key:'WASD',hint:'Move close. Your core fires automatically.',touch:'Steer closer. Your core fires automatically.'},
 {id:'skill',title:'Cast Ring of Fire',key:'E',hint:'Burn nearby drones and charge Q.',touch:'Tap E to burn nearby drones and charge Q.'},
 {id:'ultimate',title:'Cast Solar Flare',key:'Q',hint:'Spend 100 energy on a blast.',touch:'Tap Q to spend 100 energy on a blast.'},
 {id:'portal',title:'Enter a portal',key:'WASD',hint:'Fly into either portal.',touch:'Use the joystick or tap a portal to fly there.'}
];

export function createDrill(index){
 const task=drills[index];
 const goal=task.id==='attack'?2:1;
 let count=0,wait=null;
 return {
  ...task,index,goal,
  get count(){return count;},
  get done(){return count===goal;},
  record(action){
   if(action!==task.id||count>=goal)return false;
   count++;
   if(count===goal)wait=task.id==='ultimate'?1.42:task.id==='skill'?1.32:.85;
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
