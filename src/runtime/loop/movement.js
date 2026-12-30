function updatePilotMovement(dt){
  const haste=core?.id==='remielle'&&(player.skillActive||0)>0?1.25:1;
  let step=player.speed*haste*(dash>0?2.8:1)*dt;
  if(movement.touch)step=Math.min(step,movement.updateTouch(player));
  if(movement.x||movement.y){
    const nx=player.x+movement.x*step,ny=player.y+movement.y*step;
    if(!mazeBlocked(nx,player.y,player.r))player.x=nx;
    if(!mazeBlocked(player.x,ny,player.r))player.y=ny;
  }
  if(roamingSector()){
    followCore(dt);
    // Return outpaced patrols ahead of the pilot. No kills, loot, healing or
    // new identities. Guardians and ships assaulting an objective stay put.
    if(!defenseShip){
      const margin=Math.min(W,H)*.65;
      for(const e of enemies){
        if(e.hp<=0||(!survival&&e.isMiniBoss)||e.guardianMinion)continue;
        if(e.x < -margin||e.x>W+margin||e.y < -margin||e.y>H+margin){
          Object.assign(e,enemyApproach());
          e.telegraph=e.chargeTime=e.chargeWindup=0;
          if(e.salvo)e.salvo=null;
          if(e.impact)e.impact=null;
          e.cd=Math.max(.65,e.cd||0);
        }
      }
    }
  }else{
    player.x=Math.max(12,Math.min(W-12,player.x));
    player.y=Math.max(12,Math.min(H-12,player.y));
  }
  return step;
}
