function updatePilotMovement(dt){
  const haste=core?.id==='remielle'&&(player.skillActive||0)>0?1.25:1;
  const roaming=roamingSector();
  const remaining=movement.touch?movement.updateTouch(player):Infinity;
  const step=movement.flight.move(player,movement.x,movement.y,player.speed*haste,dt,{
    coreId:core?.id,
    dash:dash>0,
    distance:remaining<=2?0:remaining,
    blocked:roomType==='lockdown'?mazeBlocked:null,
    bounds:roaming?null:{left:12,right:W-12,top:12,bottom:H-12}
  });
  if(core.id==='flash'&&player.ascension>=5)
    player.charge=Math.min(100,(player.charge||0)+step*(player.path==='Stormrunner'?.5:.25));
  if(roaming){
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
  }
  return step;
}
