const speed=360;
const fadeSeconds=1/3;

function aim(c,target){
 const dx=target.x-c.x,dy=target.y-c.y,distance=Math.hypot(dx,dy);
 const scale=speed/(distance||1);
 c.vx=dx*scale;
 c.vy=dy*scale;
 return distance;
}

// A charged crystal can wait for its first target. Once in flight it can
// only hit that target. Keep the last velocity across deaths and saves.
export function advanceCrystalFlight(c,dt,enemies,well,acquire){
 if(!c.coasting){
  let target=c.targetCore?well:c.targetRef;
  if(!target&&!c.targetCore&&c.targetId!=null){
   target=enemies.find(e=>e.id===c.targetId);
   c.targetRef=target;
  }
  if(!c.targetCore&&!target&&c.targetId==null){
   target=acquire(c);
   if(!target){c.life-=dt;return null;}
   c.targetCore=target===well;
   c.targetRef=c.targetCore?null:target;
   c.targetId=c.targetCore?null:target.id??null;
  }
  if(target?.hp>0&&!target.inactive&&(c.targetCore||enemies.includes(target))){
   const distance=aim(c,target);
   const step=Math.min(dt,distance/speed);
   c.x+=c.vx*step;
   c.y+=c.vy*step;
   return distance<=target.r+9?target:null;
  }

  // Older checkpoints stored a target but no velocity.
  if(c.vx==null&&target)aim(c,target);
  c.coasting=true;
  c.targetRef=null;
  c.targetId=null;
  c.targetCore=false;
  c.life=Math.min(c.life,fadeSeconds);
 }
 if(!c.vx&&!c.vy){c.life=0;return null;}
 const step=Math.min(dt,c.life);
 c.x+=c.vx*step;
 c.y+=c.vy*step;
 c.life-=step;
 return null;
}
