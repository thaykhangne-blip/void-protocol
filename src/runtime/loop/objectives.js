const BEACON_CAPTURE_SECONDS=3;

// Return true if the objective ended this frame.
function updateObjectives(dt){
  if(((['defense','survival'].includes(roomType)&&((roomType==='defense')?defenseShip:true)))){
    if(roomTime>=roomObjective.duration){completeObjectiveRoom();return true;}
    if(state!=='playing')return true;
  }
  if(roomType==='escort'&&defenseShip&&escortRoute){
    const target=escortRoute.points[escortRoute.index];
    if(target){
      const dx=target.x-defenseShip.x,dy=target.y-defenseShip.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,escortRoute.speed*dt);
      defenseShip.x+=dx/d*step;
      defenseShip.y+=dy/d*step;
      if(d<5){
        escortRoute.index++;
        if(escortRoute.index>=escortRoute.points.length){completeObjectiveRoom();return true;}
        sfx('objective');
        notify(`ESCORT WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length} SECURED`);
      }
    }
  }
  if(roomType==='multiObjective'&&objectiveNodes.length){
    for(const node of objectiveNodes){
      if(node.captured)continue;
      const contested=enemies.some(e=>e.hp>0&&dist(e,node)<58);
      if(!contested&&dist(player,node)<68){
        node.progress+=dt;
        // Frame fractions can leave the timer just short at exactly three seconds.
        if(node.progress>=BEACON_CAPTURE_SECONDS-1e-9){
          node.progress=BEACON_CAPTURE_SECONDS;
          node.captured=true;
          sfx('objective');
          roomObjective.kills=(roomObjective.kills||0)+1;
          addEnergy(5);
          burst(node.x,node.y,node.color,18);
          notify(`BEACON ${node.label} CAPTURED · ${roomObjective.kills}/3`);
        }
      }else node.progress=Math.max(0,node.progress-dt*.5);
    }
    if(objectiveNodes.every(n=>n.captured)){completeObjectiveRoom();return true;}
  }
  if(roomType==='lockdown'&&keyNodes.length){
    for(const key of keyNodes){
      if(!key.collected&&dist(player,key)<key.r+player.r+4){
        key.collected=true;
        sfx('key_pickup');
        roomObjective.kills=(roomObjective.kills||0)+1;
        addEnergy(4);
        burst(key.x,key.y,'#ffe38a',12);
        notify(`ACCESS KEY ${key.index}/3 RECOVERED`);
      }
    }
    if(keyNodes.every(k=>k.collected)){completeObjectiveRoom();return true;}
  }
  if(roomType==='cargo'&&cargoRoute){
    if(!cargoRoute.picked&&Math.hypot(player.x-cargoRoute.from.x,player.y-cargoRoute.from.y)<32){
      cargoRoute.picked=true;
      sfx('latch');
      notify(`CARGO ${cargoRoute.delivered+1}/${cargoRoute.total} SECURED · DELIVER TO SHIP ${cargoRoute.toLabel}`);
    }
    if(cargoRoute.picked&&Math.hypot(player.x-cargoRoute.to.x,player.y-cargoRoute.to.y)<34){
      cargoRoute.delivered++;
      sfx('objective');
      if(cargoRoute.delivered>=cargoRoute.total){completeObjectiveRoom();return true;}
      const delivered=cargoRoute.delivered,total=cargoRoute.total;
      cargoRoute=createCargoRoute(delivered,total);
      notify(`DELIVERY ${cargoRoute.delivered}/${cargoRoute.total} COMPLETE · PICK UP AT SHIP ${cargoRoute.fromLabel}`);
    }
  }
}
