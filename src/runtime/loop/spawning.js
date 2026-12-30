function updateSpawns(dt,step){
  // Distance travelled advances the spawn clock, while stationary pilots still face waves.
  spawnTimer-=dt+(roamingSector()&&(movement.x||movement.y)?step/540:0);
  const hostileCap=drill?0:Math.min(fleetSlots(blackHole),4+Math.floor(room/2.5)+Math.floor(currentWorld/1)+(room>=10?2:0)+(roomType==='escort'?7:0)+(roomType==='multiObjective'?9:0)+(roomType==='challenge'?4:0));
  const hordeStillNeedsKills=!['horde','ambush'].includes(roomType)||roomObjective.kills<roomObjective.target;
  const roomStillNeedsCore=roomType!=='miniboss'||blackHole.hp>0;
  if(roomType!=='finalboss'&&roomStillNeedsCore&&spawnTimer<=0&&hordeStillNeedsKills&&enemies.length<hostileCap){
    if(roomType==='ambush'&&enemies.length+1<hostileCap){
      const entry=enemyApproach();
      spawnEnemy(entry);
      spawnEnemy({x:W-entry.x,y:H-entry.y});
    }else spawnEnemy();
    spawnTimer=Math.max(.18,(player.route?.risk ? .8 : 1)*(roomType==='ambush'?1.45:1)*(1.6-room*.035)*(roomType==='escort'?.48:roomType==='multiObjective'?.42:roomType==='challenge'?.62:1)*(currentWorld!==-1&&room>=10?Math.max(.65,.85-.02*(room-10)):1)*(roomType==='survival'?Math.max(.48,1-roomTime/roomObjective.duration*.52):roomType==='challenge'?Math.max(.58,1-(roomObjective.kills||0)/Math.max(1,roomObjective.target)*.28):1))
  }
}
