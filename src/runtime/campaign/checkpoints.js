function saveRunCheckpoint(){
  if(survival)return saveSurvival();
  if(currentWorld<0||!player||!core)return;
  saveData.campaignCheckpoint={
    world:currentWorld,
    room:Math.max(1,Math.min(world().rooms,room||1)),
    cleared:cleared||0,
    updatedAt:Date.now(),
    runState:{
      coreId:core.id,
      player:JSON.parse(JSON.stringify(player)),
      build:JSON.parse(JSON.stringify(build||[])),
      level,
      xp,
      xpNext,
      shards,
      energy,
      kills,
      ultLevel,
      shopVisits,
      stageXpEarned,
      stageXpCap,
      roomPlan:JSON.parse(JSON.stringify(roomPlan||[])),
      worldState:{
        width:W,
        height:H,
        camera:{...camera},
        roomTime,
        spawnTimer,
        roomKills,
        roomType,
        roomObjective:JSON.parse(JSON.stringify(roomObjective||{})),
        blackHole:blackHole?(()=>{
          const savedHole=JSON.parse(JSON.stringify(blackHole));
          for(const key of ['hp','maxHp','fire','gravityTick'])if(savedHole[key]===null&&blackHole[key]===Infinity)savedHole[key]=Infinity;
          return savedHole
        })():null,
        enemies:JSON.parse(JSON.stringify(enemies||[])),
        // Only gameplay fields need to survive a resume. Store references as
        // indices so a charged Forge and a spear hit the actual restored enemy.
        fields:skillFx.filter(f=>f.life>0&&(f.ascended||['aetherWell','aetherUltWell','aetherBlackSun','aetherStasis'].includes(f.type))).map(f=>({
          ...f,target:undefined,targetIndex:f.target===blackHole&&blackHole?-2:enemies.indexOf(f.target),
          capturedEnemies:f.capturedEnemies?[...f.capturedEnemies].map(e=>e?.id??e):undefined
        })),
        crystals:featherTraps.filter(f=>f.life>0&&!f.hit).map(f=>({...f,targetRef:null})),
        natureDrones:JSON.parse(JSON.stringify(natureDrones||[])),
        elementalSummons:activePrismSummons(elementalSummons,core.id,ultLevel),
        enemyShots:JSON.parse(JSON.stringify(enemyShots||[])),
        bullets:JSON.parse(JSON.stringify(bullets||[])),
        lasers:JSON.parse(JSON.stringify(lasers||[])),
        xpDrops:JSON.parse(JSON.stringify(xpDrops||[])),
        portals:player.routeFork?[]:JSON.parse(JSON.stringify(portals||[])),
        environmentHazards:JSON.parse(JSON.stringify(environmentHazards||[])),
        defenseShip:defenseShip?JSON.parse(JSON.stringify(defenseShip)):null,
        cargoRoute:cargoRoute?JSON.parse(JSON.stringify(cargoRoute)):null,
        escortRoute:escortRoute?JSON.parse(JSON.stringify(escortRoute)):null,
        objectiveNodes:JSON.parse(JSON.stringify(objectiveNodes||[])),
        keyNodes:JSON.parse(JSON.stringify(keyNodes||[])),
        keyMaze:keyMaze?JSON.parse(JSON.stringify(keyMaze)):null,
        challengeModifier:challengeModifier?JSON.parse(JSON.stringify(challengeModifier)):null,
        hazardSpawnTimer,
        hazardHitCooldown,
        objectiveClearing,
        collapseTimer,
        collapseAge,
        roomTypeName:roomType,
        checkpointState:state
      }
    }
  };
  saveData.lastWorld=currentWorld;
  persist();
}

function restoreRunPlayer(snapshot,perks){
  player=Object.assign(newPlayer(),snapshot);
  player.relicState={...snapshot.relicState};
  syncCoreRelics(player,perks);
  player.core=core;
  restoreCoreArmor(player,core);
  player.element=element;
  applyVoidWeaponStats(player,getVoidWeaponBonuses(saveData,core.id),{restoring:true});
}
