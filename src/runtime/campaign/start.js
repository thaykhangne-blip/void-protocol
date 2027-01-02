function resetRunInterface(){
  returnBuildPanelHome();
  clearToast();
  setCombatStatsOpen(false);
  for(const button of [hud.skillHud,hud.ultimateHud,hud.dashHud]){
    clearTimeout(unavailableTimers.get(button));
    unavailableTimers.delete(button);
    button.classList.remove('unavailable');
  }
  renderFieldMarket(false);
  $('fieldMarket').replaceChildren();
  hudState=undefined;
  pausedFrom='playing';
  pausedPageNodes=null;
  pausedOverlayVisible=false;
  pausedModalClassName='';
  pendingCoreSkill=false;
}

function start(resumeSavedRun=false){
  resetRunInterface();
  movement.clear(true);
  endUltimateCinematic();
  roomTransition=portalTransition=null;
  selectedPortal=hoveredPortal=null;
  station=null;
  collapseTimer=collapseAge=0;
  // Release the world-selection preview as soon as gameplay starts; previews are procedural canvas effects, not reusable run assets.
  hoveredWorldPreview=null;
  environmentHazards=[];
  hazardSpawnTimer=3.5;
  hazardHitCooldown=0;
  escortRoute=null;
  objectiveNodes=[];
  keyNodes=[];
  keyMaze=null;
  challengeModifier=null;
  featherTraps=[];
  roomDialogueShown=new Set();
  const checkpoint=!survival&&resumeSavedRun&&saveData.campaignCheckpoint&&Number(saveData.campaignCheckpoint.world)===currentWorld?saveData.campaignCheckpoint:null;
  if(!survival&&currentWorld>=0&&!resumeSavedRun){
    saveData.campaignCheckpoint=null;
    saveData.totalRuns=(saveData.totalRuns||0)+1;
    persist();
  }
  // Summons can cross room boundaries, but never a new run or a different save.
  elementalSummons=[];
  natureDrones=[];
  player=newPlayer();
  resetCompanionCombatRuntime();
  bullets=[];
  lasers=[];
  lightningArcs=[];
  enemyShots=[];
  enemies=[];
  particles=[];
  damageTexts=[];
  xpDrops=[];
  portals=[];
  blackHole=null;
  room=checkpoint?Math.max(1,Math.min(world().rooms,Number(checkpoint.room)||1)):1;
  cleared=checkpoint?Math.max(0,Number(checkpoint.cleared)||room-1):0;
  kills=0;
  energy=0;
  shards=0;
  level=1;
  xp=0;
  xpNext=30;
  levelUpsPending=0;
  coreEvolutionQueue=[];
  pendingPortalReveal=false;
  pendingWorldComplete=false;
  stageXpEarned=0;
  stageXpCap=24;
  dash=0;
  dashCooldown=0;
  dashTrails=[];
  shopVisits=0;
  ultFx=[];
  skillMissiles=[];
  skillFx=[];
  ultLevel=0;
  build=[];
  core=null;
  element=null;
  roomPlan=survival?['','endless']:checkpoint?.runState?.roomPlan?.length?checkpoint.runState.roomPlan:makeRoomPlan();
  if(currentWorld===-1){
    beginDrill(trainingSession.index);
    hideModal();
    last=performance.now();
    return;
  }
  const saved=checkpoint?.runState;
  if(saved&&saved.coreId&&Array.isArray(saved.build)&&saved.player&&typeof saved.player==='object'){
    const savedCore=cores.find(item=>item.id===saved.coreId);
    if(savedCore){
      core=savedCore;
      element=nativeElementForCore(savedCore.id);
      restoreRunPlayer(saved.player,saved.build);
      build=saved.build;
      level=Math.max(1,Number(saved.level)||1);
      xp=Math.max(0,Number(saved.xp)||0);
      xpNext=Math.max(30,Number(saved.xpNext)||30);
      shards=Math.max(0,Number(saved.shards)||0);
      energy=Math.max(0,Number(saved.energy)||0);
      kills=Math.max(0,Number(saved.kills)||0);
      ultLevel=Math.max(0,Number(saved.ultLevel)||0);
      shopVisits=Math.max(0,Number(saved.shopVisits)||0);
      stageXpEarned=Math.max(0,Number(saved.stageXpEarned)||0);
      stageXpCap=Math.max(1,Number(saved.stageXpCap)||24);
    }
  }
  enterRoom();
  if(survival){
    player.roomEntry=null;
    player.x=W/2;
    player.y=H/2;
    spawnTimer=.3;
    $('phase').textContent='SURVIVAL';
    if(!resumeSavedRun)showCoreSelection();
    return;
  }
  if(saved&&core){
    // enterRoom initializes a fresh encounter and clears temporary effects, so reapply the exact saved player state afterward.
    restoreRunPlayer(saved.player,saved.build);
    const ws=saved.worldState;
    if(ws&&typeof ws==='object'){
      roomTime=Number(ws.roomTime)||0;
      spawnTimer=Number(ws.spawnTimer)||.8;
      roomKills=Number(ws.roomKills)||0;
      roomType=ws.roomType||roomType;
      roomObjective=ws.roomObjective||roomObjective;
      // Older beacon checkpoints stored the default room timer, not a per-beacon duration.
      if(roomType==='multiObjective')roomObjective.duration=campaignRules(roomType,room,currentWorld).duration;
      blackHole=ws.blackHole?JSON.parse(JSON.stringify(ws.blackHole)):blackHole;
      if(blackHole?.inactive){
        if(blackHole.hp==null)blackHole.hp=Infinity;
        if(blackHole.maxHp==null)blackHole.maxHp=Infinity;
        if(blackHole.fire==null)blackHole.fire=Infinity;
        if(blackHole.gravityTick==null)blackHole.gravityTick=Infinity;
      }
      enemies=Array.isArray(ws.enemies)?JSON.parse(JSON.stringify(ws.enemies)):[];
      enemies=restoreFleet(enemies,blackHole);
      for(const enemy of enemies)enemy.armor??=enemyArmor(enemy);
      if(blackHole&&!blackHole.inactive)blackHole.armor??=singularityArmor(blackHole);
      if(Array.isArray(ws.fields))skillFx=ws.fields.map(f=>({
        ...f,target:f.targetIndex===-2?blackHole:enemies[f.targetIndex],
        capturedEnemies:f.type==='aetherBlackSun'?new Set(f.capturedEnemies||[]):undefined
      }));
      if(Array.isArray(ws.crystals))featherTraps=structuredClone(ws.crystals);
      camera.x=Number.isFinite(ws.camera?.x)?ws.camera.x:0;
      camera.y=Number.isFinite(ws.camera?.y)?ws.camera.y:0;
      natureDrones=Array.isArray(ws.natureDrones)?JSON.parse(JSON.stringify(ws.natureDrones)):[];
      player.natureDrones=natureDrones;
      elementalSummons=activePrismSummons(ws.elementalSummons,core.id,ultLevel);
      enemyShots=Array.isArray(ws.enemyShots)?JSON.parse(JSON.stringify(ws.enemyShots)):[];
      bullets=Array.isArray(ws.bullets)?JSON.parse(JSON.stringify(ws.bullets)):[];
      lasers=Array.isArray(ws.lasers)?JSON.parse(JSON.stringify(ws.lasers)):[];
      xpDrops=Array.isArray(ws.xpDrops)?JSON.parse(JSON.stringify(ws.xpDrops)):[];
      portals=Array.isArray(ws.portals)?JSON.parse(JSON.stringify(ws.portals)):[];
      environmentHazards=Array.isArray(ws.environmentHazards)?JSON.parse(JSON.stringify(ws.environmentHazards)):[];
      defenseShip=ws.defenseShip?JSON.parse(JSON.stringify(ws.defenseShip)):null;
      cargoRoute=ws.cargoRoute?JSON.parse(JSON.stringify(ws.cargoRoute)):null;
      escortRoute=ws.escortRoute?JSON.parse(JSON.stringify(ws.escortRoute)):null;
      objectiveNodes=Array.isArray(ws.objectiveNodes)?JSON.parse(JSON.stringify(ws.objectiveNodes)):[];
      keyNodes=Array.isArray(ws.keyNodes)?JSON.parse(JSON.stringify(ws.keyNodes)):[];
      keyMaze=ws.keyMaze?JSON.parse(JSON.stringify(ws.keyMaze)):null;
      if(keyMaze)keyMaze.keys=keyNodes;
      // Pre-scaling saves lack dimensions. A centered maze preserves both extents.
      if(ws.width&&ws.height)reflowRoom(ws.width,ws.height);
      else if(keyMaze)reflowRoom(keyMaze.ox*2+keyMaze.cols*keyMaze.cell,keyMaze.oy*2+keyMaze.rows*keyMaze.cell);
      challengeModifier=ws.challengeModifier?JSON.parse(JSON.stringify(ws.challengeModifier)):null;
      hazardSpawnTimer=Number(ws.hazardSpawnTimer)||3.5;
      hazardHitCooldown=Number(ws.hazardHitCooldown)||0;
      // A campaign-menu save is taken from a paused active room. Never resume into a stale room-clear/collapse state.
      objectiveClearing=!!ws.objectiveClearing;
      collapseTimer=Number(ws.collapseTimer)||0;
      collapseAge=Number(ws.collapseAge)||0;
      pendingPortalReveal=!!ws.pendingPortalReveal;
      pendingWorldComplete=!!ws.pendingWorldComplete;
    }
    restoreAscension();
    if(player.routeFork&&!coreEvolutionQueue.length){restoreRouteFork();return;}
    state='playing';
    hideModal();
    updateUI();
    last=performance.now();
    if(coreEvolutionQueue.length)showCoreEvolution();
    notify('RUN RESUMED');
  }
  else showCoreSelection();
}
