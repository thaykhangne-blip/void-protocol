// Infernal Barrage always uses the primary shot's lock. Refinement adds
// a second launch point without rotating the aim off the selected enemy.
export function fireCinderBarrage(bullets,player,target,rank,range){
 const count=rank>=3?2:1;
 const angle=Math.atan2(target.y-player.y,target.x-player.x);
 const dx=Math.cos(angle),dy=Math.sin(angle);
 const speed=Math.max(220,player.shotSpeed*.76);
 for(let i=0;i<count;i++){
  const side=count===1?0:i===0?-11:11;
  const x=player.x+dx*9-dy*side,y=player.y+dy*9+dx*side;
  const aim=Math.atan2(target.y-y,target.x-x);
  bullets.push({
   x,y,vx:Math.cos(aim)*speed,vy:Math.sin(aim)*speed,
   r:3.5,life:3.2,rangeLeft:range*2,damage:player.damage*.42,color:'#ff5a36',
   type:'voidWeaponFireball',pierce:0,hitEnemies:[],fromVoidWeapon:true,
   homingTarget:target,homingTargetLocked:true,homingTargetLost:false
  });
 }
}

// Return the travel time for the shared projectile movement step. Stop
// at the target center even if a fast shot would cross it in one frame.
export function guideCinderFireball(shot,dt,enemies,well){
 const target=shot.homingTarget;
 if(!target||shot.homingTargetLost||target.hp<=0||target.inactive||target.delusion>0||
    (target!==well&&!enemies.includes(target))){
  shot.homingTarget=null;
  shot.homingTargetLost=true;
  shot.coasting=true;
  shot.life=Math.min(shot.life,.24);
  return dt;
 }
 const dx=target.x-shot.x,dy=target.y-shot.y;
 const distance=Math.hypot(dx,dy);
 if(!distance)return 0;
 const speed=Math.hypot(shot.vx,shot.vy);
 shot.vx=dx*speed/distance;
 shot.vy=dy*speed/distance;
 return Math.min(dt,distance/speed);
}
