// Units are arena pixels. Integrating this short ease-out in simulation time
// gives a hit the same displacement on a 30 Hz or a 144 Hz display.
const travelTime=.115;
const recovery=.19;

function anchored(e){
 return e.isBoss||e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='boss'||
  e.chargeTime>0||e.chargeWindup>0||e.telegraph>0||e.rooted>0||e.vineBound>0||e.frozen>0;
}

export function pushOnHit(enemy,angle,critical,damage){
 if(!enemy.role||enemy.hp<=0||enemy.impact||anchored(enemy))return;
 const mass=enemy.role==='tank'||enemy.role==='warden'?.32:enemy.role==='rammer'?.55:1;
 const force=Math.min(1,damage/Math.max(1,enemy.maxHp)*3);
 const distance=(7+force*4)*(critical?1.45:1)*(enemy.isElite?.68:1)*mass;
 enemy.impact={x:Math.cos(angle)*distance,y:Math.sin(angle)*distance,age:0};
}

export function stepImpact(enemy,dt){
 const hit=enemy.impact;
 if(!hit)return;
 const before=hit.age;
 hit.age+=dt;
 if(before<travelTime){
  // A locked aim line or charge must never slide sideways after its tell.
  if(anchored(enemy))hit.x=hit.y=0;
  const fraction=(1-before/travelTime)**3-Math.max(0,1-hit.age/travelTime)**3;
  enemy.x+=hit.x*fraction;
  enemy.y+=hit.y*fraction;
 }
 if(hit.age>=recovery)enemy.impact=null;
}

// Prefer the projectile's final heading for ricochets, homing shots and pierces.
export function impactAngle(target,source,projectile){
 if(projectile&&(projectile.vx||projectile.vy))return Math.atan2(projectile.vy,projectile.vx);
 return Math.atan2(target.y-source.y,target.x-source.x);
}

// Intersect the path actually travelled this tick with each hurt circle.
// Return the first impact so a single shot cannot hit a drone and a convoy.
export function shotContact(shot,dt,pilot,drones,ship,hole){
 const x=shot.x,y=shot.y,dx=shot.vx*dt,dy=shot.vy*dt;
 const length2=dx*dx+dy*dy;
 let first=null,time=Infinity;
 function consider(target,radius){
  const sx=x-target.x,sy=y-target.y,sum=shot.r+radius;
  const c=sx*sx+sy*sy-sum*sum;
  let t=0;
  if(c>0){
   const b=sx*dx+sy*dy;
   if(b>=0||!length2)return;
   const disc=b*b-length2*c;
   if(disc<0)return;
   t=(-b-Math.sqrt(disc))/length2;
  }
  if(t<=1&&t<time){time=t;first=target;}
 }
 if(drones)for(const drone of drones)if(drone.hp>0)consider(drone,9);
 consider(pilot,pilot.r);
 if(ship)consider(ship,ship.r);
 // Enemy volleys originate on the singularity rim. Only absorb shots
 // travelling into it, including at high frame rates with very short steps.
 if(hole&&!hole.inactive&&(x-hole.x)*dx+(y-hole.y)*dy<0)consider(hole,hole.r);
 return first;
}

// Highlight only inbound shots whose course crosses the pilot in the next
// quarter second. This is a visual cue, never a larger collision radius.
export function incomingShot(shot,pilot){
 const dx=pilot.x-shot.x,dy=pilot.y-shot.y;
 const approach=dx*shot.vx+dy*shot.vy;
 if(approach<=0)return false;
 const speed2=shot.vx*shot.vx+shot.vy*shot.vy;
 if(approach>speed2*.25)return false;
 const cross=shot.vx*dy-shot.vy*dx;
 return cross*cross<=(pilot.r+shot.r)**2*speed2;
}
