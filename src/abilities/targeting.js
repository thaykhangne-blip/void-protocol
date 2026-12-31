// Shared target selection for all player-core primary auto-attacks.
// Every core has a finite targeting radius. Singular cores receive priority only when
// they are inside that same radius, rather than bypassing range limits.
export function getPrimaryAttackTarget({ player, core, coreTargetRange, nearestTarget, aim, enemies, blackHole }) {
 if (!player) return null;
 const coreId = core?.id || 'ember';
 const extendedProjectileCore = ['ember', 'frost', 'remielle', 'elemental'].includes(coreId);
 const maxRange = coreId === 'corvus' ? (core.range ?? 260) * (player.sovereign > 0 ? 1.4 : 1)
  : extendedProjectileCore ? coreTargetRange * 1.5 : coreTargetRange;
 if(aim){
  const direct=aimedTarget(player,aim,maxRange,enemies,blackHole);
  if(direct||coreId!=='corvus')return direct;
  // A manual sweep can connect even when the cursor is between targets.
  const angle=Math.atan2(aim.y-player.y,aim.x-player.x);
  const full=player.swingCount%3===2||player.sovereign>0;
  let target=null,limit=maxRange;
  for(const t of [...enemies,blackHole]){
   if(!t||t.inactive||t.hp<=0)continue;
   const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy);
   if(d>limit||(!full&&Math.cos(Math.atan2(dy,dx)-angle)<Math.cos(.42*Math.PI)))continue;
   target=t;
   limit=d;
  }
  return target;
 }
 // nearestTarget prioritizes the singularity only if it is within maxRange;
 // otherwise, a normal enemy in range remains a valid target.
 return nearestTarget(maxRange);
}

// Prefer the enemy under the cursor, even over a nearby boss. Aiming
// through a group instead picks the first enemy along the firing line.
function aimedTarget(player,aim,range,enemies,blackHole){
 const dx=aim.x-player.x,dy=aim.y-player.y;
 const length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
 let pointed=null,closest=Infinity,first=null,depth=Infinity;
 for(let i=0;i<=enemies.length;i++){
  const e=i===enemies.length?blackHole:enemies[i];
  if(!e||e.hp<=0||e.inactive)continue;
  const x=e.x-player.x,y=e.y-player.y;
  if(x*x+y*y>range*range)continue;
  const radius=e.r||10;
  const distance=(x-dx)**2+(y-dy)**2;
  if(distance<(radius+8)**2&&distance<closest){
   closest=distance;
   pointed=e;
  }
  const along=x*ux+y*uy;
  if(along>0&&along<depth&&Math.abs(x*uy-y*ux)<=radius+4){
   first=e;
   depth=along;
  }
 }
 return pointed||first;
}
