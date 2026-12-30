function update(dt){
  if(state==='station'){updateStation(dt);return;}
  if(state==='portal'){updatePortalFlight(dt);return;}
  if(state==='portalTransition'&&portalTransition){updateRouteTransition(dt);return;}

  if(ultimateCinematic){
    // A basic attack or E fired just before Q must finish during the charge.
    if(core?.id==='flash')advanceLightningArcs(dt);
    ultimateCinematic.timer-=dt;
    if(ultimateCinematic.timer<=0){
      endUltimateCinematic();
      resolveUltimateCast();
    }
    return;
  }
  // Keep short presentation-only effects alive while gameplay is paused for the level-up reveal.
  if(state==='levelupIntro'){
    for(const star of stars){
      star.y+=((star.s===1?24:46)+(star.p%2)*7)*dt;
      star.x-=(((star.s===1?24:46)+(star.p%2)*7)*.13)*dt;
      if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
      if(star.x<-2)star.x=W+2;
    }
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;}
    compactEffectsByLife(particles);
    for(const fx of skillFx)if(!fx.ascended&&!fx.type?.startsWith('aether'))fx.life-=dt;
    compactEffectsByLife(skillFx);
    return;
  }
  // Drift the starfield while the Explorer is in flight. Nearby/brighter stars move faster to create depth.
  if(player&&!reducedMotion.matches&&['playing','portal','collapse','portalTransition','roomTransition'].includes(state)){
    for(const star of stars){
      const speed=state==='playing'?(star.s===1?2:5):(star.s===1?24:46)+(star.p%2)*7;
      star.y+=speed*dt;
      star.x-=speed*.13*dt;
      if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
      if(star.x<-2)star.x=W+2;
    }
  }
  if(blackHole)updateElementalEffects(blackHole,dt);
  if(player)player.eventideHealTimer=2.5;
  updatePrismAllies(dt);
  if(roomTransition){
    const transition=roomTransition;
    transition.elapsed+=dt;
    if(transition.phase==='out'&&transition.elapsed>=transition.fadeOut){
      transition.phase='in';
      transition.elapsed=0;
      transition.callback?.();
    }else if(transition.phase==='in'&&transition.elapsed>=transition.fadeIn){roomTransition=null;}
    return;
  }
  updateDamageTexts(dt);
  if(state==='playing')updateCompanionCombat(dt);
  if(player?.dashMomentumTimer>0)player.dashMomentumTimer=Math.max(0,player.dashMomentumTimer-dt);
  if(player?.voidWeaponBloodTimer>0)player.voidWeaponBloodTimer=Math.max(0,player.voidWeaponBloodTimer-dt);
  if(player&&core&&state==='playing'&&(player.pulseAura||0)>0){
    const pulseRank=Math.min(8,Math.ceil(player.pulseAura/24));
    player.pulseTimer=(player.pulseTimer||0)-dt;
    if(player.pulseTimer<=0){
      player.pulseTimer=2.25;
      const radius=80+pulseRank*10,pulseDamage=player.damage*(.38+(pulseRank-1)*.10),pulseColor=core.color||'#72f6ff';
      skillFx.push({type:'pulseReactor',x:player.x,y:player.y,life:.48,max:.48,radius,color:pulseColor});
      burst(player.x,player.y,pulseColor,Math.min(18,7+pulseRank));
      for(const target of enemies){
        if(target.hp>0&&dist(player,target)<=radius+(target.r||0)){applyDamage(target,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(target.x,target.y,pulseColor,3);}
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<=radius+(blackHole.r||0)){
        applyDamage(blackHole,pulseDamage,pulseColor,true,'PULSE REACTOR');
        burst(blackHole.x,blackHole.y,pulseColor,5);
      }
    }
  }
  updateAlliedDrones(dt);
  advanceLightningArcs(dt);
  if(state==='collapse'){
    updateCollapse(dt);
    return;
  }
  if(state!=='playing')return;
  if(player?.roomEntry){
    const a=player.roomEntry;
    a.elapsed+=dt;
    const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);
    player.x=a.startX+(a.targetX-a.startX)*e;
    player.y=a.startY+(a.targetY-a.startY)*e;
    if(t>=1){player.x=a.targetX;player.y=a.targetY;player.roomEntry=null;}else{return;}
  }
  advanceRoomClock(dt);
  if(state!=='playing')return;
  if(updateObjectives(dt))return;
  updateCoreSkill(dt);
  updatePassiveAttacks(dt);
  const step=updatePilotMovement(dt);
  updateAetherBeamQueue(dt);
  updateHazardsAndDrops(dt);

  const bh=blackHole;
  if(!bh||typeof bh!=='object')return;
  updateSingularity(dt,bh);
  if(survival){
    tickSurvival(dt);
    if(state==='dead')return;
  }else updateSpawns(dt,step);

  updatePlayerShots(dt,bh);
  if(updateEnemyFleet(dt))return;
  if(updateHostileShots(dt,bh))return;
  if(bh.hp<=0&&state==='playing'&&!enemies.some(e=>e.isMiniBoss&&e.hp>0)){bh.hp=0;beginCoreCollapse()}
  for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
  compactEffectsByLife(particles);
  updateUI()
}
