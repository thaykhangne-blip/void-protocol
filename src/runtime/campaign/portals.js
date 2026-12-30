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
  if(player&&(player.repairMatrix||0)>0){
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
  // Companion access unlocks after clearing World 1, Room 10. Persist before showing the milestone delivery.
  if(currentWorld===0&&room>=10&&!saveData.companionSystemUnlocked){
    const unlock=unlockCompanionSystemAfterClear(saveData,currentWorld,room);
    saveData=unlock.saveData;
    if(unlock.newlyUnlocked){
      persist();
      showModal('NEW SYSTEM UNLOCKED','COMPANION REGISTRY','Recruit companions through Mystery Deliveries. Equip one from core selection.',[{glyph:'→',color:'#72f6ff',title:'CONTINUE CAMPAIGN',desc:'Proceed to the room reward and portal selection.',action:()=>showPortals()}]);
      return;
    }
  }
  // Safety net: every campaign milestone must present its delivery before room dialogue.
  if(currentWorld>=0&&[5,10,15,20].includes(room)){
    const milestoneKey=`${currentWorld}:${room}`;
    if(!milestoneDeliveriesPresented.has(milestoneKey)){
      const pending=(saveData.pendingVoidWeaponRewards||[]).find(item=>Number(item.worldId)===Number(currentWorld)&&Number(item.roomNumber)===Number(room));
      let delivery=pending;
      if(!delivery){
        const roll=Math.random();
        let rarity=null;
        if(roll<.05)rarity='legendary';else if(roll<.17)rarity='unique';else if(roll<.50)rarity='rare';
        if(rarity){
          const pool=voidWeapons.filter(weapon=>weapon.rarity===rarity);
          const weapon=pool[Math.floor(Math.random()*pool.length)];
          const grant=grantVoidWeaponToSave(saveData,weapon.id,1);
          saveData=grant.saveData;
          delivery={type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments:grant.convertedFragments||0,worldId:currentWorld,roomNumber:room,claimKey:`fallback:${currentWorld}:${room}:${Date.now()}`};
        }
        else{
          const amount=15+currentWorld*5;
          saveData.coreCurrency=(saveData.coreCurrency||0)+amount;
          delivery={type:'nexus-fragments',amount,worldId:currentWorld,roomNumber:room,claimKey:`fallback:${currentWorld}:${room}:${Date.now()}`};
        }
        saveData.pendingVoidWeaponRewards=[...(saveData.pendingVoidWeaponRewards||[]),delivery];
        persist();
      }
      milestoneDeliveriesPresented.add(milestoneKey);
      showVoidWeaponDelivery(delivery,()=>showPortals());
      return;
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
  openRouteFork();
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
