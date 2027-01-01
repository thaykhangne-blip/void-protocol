function updateCollapse(dt){
  if(collapseAge===0)startFieldDelivery();
  collapseAge+=dt;
  collapseTimer-=dt;
  if(blackHole){blackHole.spin+=dt*5;blackHole.r=Math.max(1,blackHole.r*(1-dt*.85));}
  for(const orb of xpDrops){
    orb.pulse+=dt*8;
    const dx=player.x-orb.x,dy=player.y-orb.y,d=Math.hypot(dx,dy)||1;
    const speed=360+Math.min(620,d*1.5);
    orb.x+=dx/d*speed*dt;
    orb.y+=dy/d*speed*dt;
    if(d<player.r+orb.r+8){sfx('xp');if(orb.medkit)restoreHull(Math.ceil(player.maxHp*.06));else gainXP(orb.value);orb.life=0;burst(player.x,player.y,'#ff79b8',4)}
  }
  compactEffectsByLife(xpDrops);
  for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
  compactEffectsByLife(particles);
  if(collapseTimer<=0&&(xpDrops.length===0||(currentWorld>=0&&[5,10,15,20].includes(room)))){
    environmentHazards=[];
    hazardSpawnTimer=3.5;
    hazardHitCooldown=0;
    // A clear guarantees the next room's level floor. Never award a
    // second draft for the same level or interrupt a Survival encounter.
    if(currentWorld>=0&&!survival&&room<20&&level<=room&&player)gainXP(Math.max(0,xpNext-xp));
    const defeatedFinalBoss=!!blackHole?.isFinalBoss;
    blackHole=null;
    if(levelUpsPending>0||coreEvolutionQueue.length){
      state='playing';
      pendingWorldComplete=defeatedFinalBoss;
      pendingPortalReveal=!defeatedFinalBoss;
      if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp();
    }else if(defeatedFinalBoss)completeWorld();
    else showPortals();
  }
}
