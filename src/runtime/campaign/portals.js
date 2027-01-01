function finishPortalRoom(){
  if(roomTransition||portalTransition)return;
  if(survival)return;
  roomTransition={phase:'out',elapsed:0,fadeOut:.22,fadeIn:.38,callback:finishPortalRoomNow};
  state='roomTransition';
  hideModal();
  return;
}

function finishPortalRoomNow(){
  if(player.routeFork)commitRoute();
  if(core?.id!=='corvus'&&player&&(player.repairMatrix||0)>0){
    const restored=Math.min(Math.max(0,player.maxHp-player.hp),8*Math.min(3,player.repairMatrix));
    if(restored>0){
      player.hp+=restored;
      recordCombatMetric('healingReceived',restored);
      damageTexts.push({x:player.x+rand(-4,4),y:player.y-player.r-10,vx:0,vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#83ffc5',crit:false});
      burst(player.x,player.y,'#83ffc5',5);
    }
  }
  cleared++;
  if(currentWorld>=0){
    saveData.campaignCheckpoint={world:currentWorld,room:Math.min(world().rooms,room+1),cleared:cleared,updatedAt:Date.now()};
    saveData.lastWorld=currentWorld;
    persist()
  }
  if(room>=world().rooms){
    saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,world().rooms);
    saveData.campaignCheckpoint=null;
    persist();
    completeWorld();
    return
  }
  room++;
  enterRoom();
  saveRunCheckpoint();
  state='playing';
  hideModal();
  last=performance.now();
  updateUI()
}

function continueAfterRoomClear(){
  if(pendingWorldComplete){pendingWorldComplete=false;completeWorld();return;}
  if(pendingPortalReveal){pendingPortalReveal=false;showPortals();return;}
}

function randomCoreEdge(){
  const edge=Math.floor(Math.random()*4);
  const pad=(player?.r||12)+10;
  if(edge===0)return {edge:'top',x:W/2,y:pad};
  if(edge===1)return {edge:'bottom',x:W/2,y:H-pad};
  if(edge===2)return {edge:'left',x:pad,y:H/2};
  return {edge:'right',x:W-pad,y:H/2};
}
function showPortals(){
  if(player.routeFork)return;
  // Companion access is independent of the automatic room drop.
  if(currentWorld===0&&room>=10&&!saveData.companionSystemUnlocked){
    const unlock=unlockCompanionSystemAfterClear(saveData,currentWorld,room);
    saveData=unlock.saveData;
    if(unlock.newlyUnlocked){
      persist();
      showRegistryNotice();
    }
  }
  // Portal selection is an in-run canvas state, not a menu. Remove any stale menu back controls.
  document.querySelectorAll('#worldHoloBack,.world-holo-back').forEach(button=>button.remove());
  const dialogueScene=currentWorld>=0?inRunCommsScenes.find(scene=>scene.worldIndex===currentWorld&&scene.room===room):null;
  if(dialogueScene&&!roomDialogueShown.has(room)){
    roomDialogueShown.add(room);
    const sceneForPlay=withEvidence(dialogueScene,saveData.storyProgress.recoveredFiles);
    narrative.play(sceneForPlay,{force:true,markSeen:true,presentation:'field',onComplete:()=>showPortals()});
    return;
  }
  awardCoreCurrency();
  clearRoomProjectiles();
  clearAuralisRoomEffects();
  clearNatureRoomEffects();
  featherTraps=[];
  blackHole=null;
  enemies=[];
  openRouteFork(currentWorld>=0?nextSignal(player,room,pick):null);
}

function beginCoreCollapse(){
  if(state!=='playing')return;
  clearFxType='singularity';
  clearAuralisRoomEffects();
  clearFlashRoomEffects();
  clearNatureRoomEffects();
  state='collapse';
  sfx('clear');
  collapseTimer=2.45;
  collapseAge=0;
  pendingPortalReveal=false;
  const coreShardReward=blackHole?.isFinalBoss?160:blackHole?.elite?30:18;
  addShards(coreShardReward);
  notify(blackHole?.isFinalBoss?`FINAL BOSS DEFEATED · +${coreShardReward} VOID SHARDS`:`SINGULARITY DESTROYED · +${coreShardReward} VOID SHARDS`);
  for(const orb of xpDrops){orb.life=999;orb.corePull=true;}
  addEnergy(25);
  if(blackHole?.elite)kills++;
  bullets=[];
  enemyShots=[];
  supernovaBurst(blackHole.x,blackHole.y,blackHole.r||34,blackHole.hollowSun?'#e2d17c':blackHole.isFinalBoss?'#ff79b8':'#bd92ff',!!blackHole.isFinalBoss);
  notify('SINGULARITY COLLAPSE IMMINENT');
}

function beginPortalTransition(portal){
  if(!['portal','station'].includes(state)||portalTransition||roomTransition||!portal)return;
  const pilot=portal.exit?station.pilot:player;
  movement.clear();
  drill?.record('portal');
  portalTransition={
    route:portal,
    elapsed:0,
    startX:pilot.x,
    startY:pilot.y,
    duration:reducedMotion.matches ? .06 : .44,
    travelDuration:reducedMotion.matches ? .06 : .3
  };
  state='portalTransition';
  sfx('portal');
}
