const speed=360;
const fadeSeconds=1/3;

function aim(c,target){
 const dx=target.x-c.x,dy=target.y-c.y,distance=Math.hypot(dx,dy);
 const scale=speed/(distance||1);
 c.vx=dx*scale;
 c.vy=dy*scale;
 return distance;
}

function coast(c,dt){
 c.coasting=true;
 c.targetRef=null;
 c.targetId=null;
 c.targetCore=false;
 c.life=Math.min(c.life,fadeSeconds);
 if(!c.vx&&!c.vy){c.life=0;return;}
 const step=Math.min(dt,c.life);
 c.x+=c.vx*step;
 c.y+=c.vy*step;
 c.life-=step;
}

// A launched crystal or Dawn feather can only track its original target.
// Once that lock breaks, preserve the last velocity even across a save.
export function trackAuralisTarget(c,dt,enemies,well){
 if(!c.coasting){
  let target=c.targetCore?well:c.targetRef;
  if(!target&&!c.targetCore&&c.targetId!=null){
   // Older checkpoints only stored the enemy ID.
   target=enemies.find(e=>e.id===c.targetId);
   c.targetRef=target;
  }
  if(target?.hp>0&&!target.inactive&&!(target.delusion>0)&&(c.targetCore||enemies.includes(target)))return target;
  if(c.vx==null&&target)aim(c,target);
 }
 coast(c,dt);
 return null;
}

// Only an unlaunched crystal may wait for its first target.
export function advanceCrystalFlight(c,dt,enemies,well,acquire){
 if(!c.coasting&&!c.targetCore&&!c.targetRef&&c.targetId==null){
  const target=acquire(c);
  if(!target){c.life-=dt;return null;}
  c.targetCore=target===well;
  c.targetRef=c.targetCore?null:target;
  c.targetId=c.targetCore?null:target.id??null;
 }
 const target=trackAuralisTarget(c,dt,enemies,well);
 if(!target)return null;
 const distance=aim(c,target);
 const step=Math.min(dt,distance/speed);
 c.x+=c.vx*step;
 c.y+=c.vy*step;
 return distance<=target.r+9?target:null;
}
