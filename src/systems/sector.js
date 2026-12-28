// One budget for all living threats, including the singularity (stored separately).
export const hostileLimit=24;
export function fleetSlots(well){
 return hostileLimit-(well&&!well.inactive&&well.hp>0?1:0);
}

export function restoreFleet(fleet,well){
 const capacity=fleetSlots(well);
 if(fleet.length<=capacity)return fleet;
 // Older saves could exceed the new ceiling. Keep encounter objectives first.
 return fleet.filter(e=>e.isMiniBoss).concat(fleet.filter(e=>!e.isMiniBoss)).slice(0,capacity);
}

// Cross the viewport perimeter beyond the hull radius. A pilot moving in a
// straight line meets some ships head on and can still be flanked.
export function approachPoint(width,height,motion,random=Math.random){
 const margin=38;
 let edge=Math.floor(random()*4);
 if((motion.x||motion.y)&&random()<.63){
  edge=random()*(Math.abs(motion.x)+Math.abs(motion.y))<Math.abs(motion.x)
   ? (motion.x<0?0:1) : (motion.y<0?2:3);
 }
 return {
  x:edge<2?(edge===0?-margin:width+margin):random()*width,
  y:edge>=2?(edge===2?-margin:height+margin):random()*height
 };
}

// Small free movement zone, exponential chase and a safety limit for instant
// teleports. Keep the view still when a key is released inside the free zone.
export function followAxis(position,span,dt){
 const delta=position-span/2,excess=Math.max(0,Math.abs(delta)-span*.055);
 const travel=Math.max(excess*(1-Math.exp(-dt*11)),Math.abs(delta)-span*.21);
 return Math.sign(delta)*(excess<.01?0:travel);
}

// Floating origin. Only visit owned coordinates, never references such as
// projectile.target or beam.fromEnemy, which are already in the actor list.
export function panPoint(point,dx,dy){
 if(!point)return;
 if(point.x!==undefined){point.x-=dx;point.y-=dy;}
 if(point.tx!==undefined){point.tx-=dx;point.ty-=dy;}
 if(point.x1!==undefined){
  point.x1-=dx;point.y1-=dy;
  point.x2-=dx;point.y2-=dy;
 }
 if(point.originX!==undefined){point.originX-=dx;point.originY-=dy;}
 if(point.destinationX!==undefined){point.destinationX-=dx;point.destinationY-=dy;}
 if(point.aimX!=null){point.aimX-=dx;point.aimY-=dy;}
 if(point.chargeX!=null){point.chargeX-=dx;point.chargeY-=dy;}
 if(point.pts)panGroup(point.pts,dx,dy);
}
export function panGroup(items,dx,dy,count=items.length){
 for(let i=0;i<count;i++)panPoint(items[i],dx,dy);
}

export function wrapSector(value,span){
 return value-Math.floor(value/span)*span;
}
