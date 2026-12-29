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
