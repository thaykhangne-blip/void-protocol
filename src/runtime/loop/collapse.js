function updateCollapse(dt){
  collapseAge+=dt;
  collapseTimer-=dt;
  if(blackHole){blackHole.spin+=dt*5;blackHole.r=Math.max(1,blackHole.r*(1-dt*.85));}
  for(const orb of xpDrops){
    orb.pulse+=dt*8;
    const dx=player.x-orb.x,dy=player.y-orb.y,d=Math.hypot(dx,dy)||1;
    const speed=360+Math.min(620,d*1.5);
    orb.x+=dx/d*speed*dt;
    orb.y+=dy/d*speed*dt;
    if(d<player.r+orb.r+8){sfx('xp');gainXP(orb.value);orb.life=0;burst(player.x,player.y,'#ff79b8',4)}
  }
  compactEffectsByLife(xpDrops);
  for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
  compactEffectsByLife(particles);
  if(collapseTimer<=0&&(xpDrops.length===0||(currentWorld>=0&&[5,10,15,20].includes(room)))){
    environmentHazards=[];
    hazardSpawnTimer=3.5;
    hazardHitCooldown=0;
    const defeatedFinalBoss=!!blackHole?.isFinalBoss;
    let newlyAwardedMilestoneReward=null;
    if(currentWorld>=0&&[5,10,15,20].includes(room)){
      const milestoneReward=resolveVoidWeaponMilestoneReward(saveData,currentWorld,room);
      if(milestoneReward.awarded){saveData=milestoneReward.saveData;newlyAwardedMilestoneReward=milestoneReward.reward||null;persist();}
    }
    blackHole=null;
    const pendingDelivery=newlyAwardedMilestoneReward||(saveData.pendingVoidWeaponRewards||[]).find(item=>Number(item.worldId)===Number(currentWorld)&&Number(item.roomNumber)===Number(room));
    const continueAfterCollapse=()=>{
      if(levelUpsPending>0||coreEvolutionQueue.length){
        state='playing';
        pendingWorldComplete=defeatedFinalBoss;
        pendingPortalReveal=!defeatedFinalBoss;
        if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()
      }else if(defeatedFinalBoss){completeWorld()}else showPortals()
    };
    if(pendingDelivery){
      pendingPortalReveal=false;
      pendingWorldComplete=false;
      showVoidWeaponDelivery(pendingDelivery,continueAfterCollapse)
    }else continueAfterCollapse()
  }
}
