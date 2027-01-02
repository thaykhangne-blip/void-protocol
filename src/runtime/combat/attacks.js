function configureVoidWeaponAutoAttack(target){
  if(!player?.voidWeaponPassive||!target)return;
  const effect=player.voidWeaponPassive;
  if(!['cinder-oath','stillpoint','eventide-array','thunderclap-protocol'].includes(effect))return;
  player.voidWeaponAutoCount=(player.voidWeaponAutoCount||0)+1;
  const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
  if(effect==='eventide-array'&&player.voidWeaponAutoCount>=[5,5,4,4,3][rank-1]){
    player.voidWeaponAutoCount=0;
    player.voidWeaponChargedAttack=true;
    player.voidWeaponChargedTarget=target===blackHole?blackHole:(enemies.filter(e=>e.hp>0&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b))[0]||target);
  }else if(effect==='thunderclap-protocol'&&player.voidWeaponAutoCount>=[6,5,4,3,3][rank-1]){
    player.voidWeaponAutoCount=0;
    player.voidWeaponChargedAttack=true;
    player.voidWeaponChargedTarget=target;
  }else if(effect==='cinder-oath'){
    fireCinderBarrage(bullets,player,heatPriority(target),rank,CORE_TARGET_RANGE);
  }
}

function shoot(){
  // Black Sun suspends Aether's ring pulses and all auto-attack-triggered Void Weapon effects.
  if(blackSunActive())return null;
  const manual=saveData.attackMode==='lmb';
  const aim=manual?movement.takeAim():null;
  if(manual&&!aim)return null;
  let target=getPrimaryAttackTarget(aim);
  if(target?.role==='stalker'&&phaseOut(target)){
    burst(target.x,target.y,target.color,8);
    target=getPrimaryAttackTarget(aim);
  }
  if(!target&&!aim)return null;
  const echoAttackTarget=activeCompanion()?.id==='echo'?target:null;
  player.voidWeaponOnPrimaryAttack=configureVoidWeaponAutoAttack;
  const attack={
    player,
    blackHole,
    reapCrescent,
    relayBolt,
    enemies,
    addEnergy,
    core,
    CORE_TARGET_RANGE,
    aim,
    getPrimaryAttackTarget:()=>target,
    sfx,
    pick,
    ELEMENTAL_CORE_ELEMENTS,
    bullets,
    launchElementalVerdantSalvo,
    natureDrones,
    withinCoreRange,
    dist,
    skillFx,
    rand,
    applyDamage,
    triggerRicochetChain,
    burst,
    pointSegmentDistance,
    W,
    H,
    lasers,
    RICOCHET_LINK_RANGE,
    addLightningArc,
    element,
    energy,
    firePhaseFlowAttack
  };
  const firstArc=core.id==='flash'?lightningArcs.length:-1;
  const nextShootCd=executeAutoAttack(attack);
  player.voidWeaponOnPrimaryAttack=null;
  if(target&&player.voidWeaponPassive==='general-omega-spindle'){
    player.spindleCount=player.spindleTime>0?(player.spindleCount||0)+1:1;
    player.spindleTime=2;
    if(player.spindleCount>=6){
      player.spindleCount=0;
      const start=bullets.length,beam=player.aetherBeamQueue?.length||0;
      executeAutoAttack({...attack,omegaEcho:true,addEnergy:()=>{},applyDamage:(t,n,color,crit,tag='')=>
        applyDamage(t,n,color,crit,'OMEGA ECHO '+tag)});
      for(let i=start;i<bullets.length;i++)bullets[i].omega=true;
      for(let i=beam;i<(player.aetherBeamQueue?.length||0);i++)player.aetherBeamQueue[i].omega=true;
      burst(player.x,player.y,'#b2eaff',8);
    }
  }
  if(player?.voidWeaponPassive==='eventide-array'&&player.voidWeaponChargedAttack&&core?.id==='nova'&&!skillFx.some(f=>(f.type==='aetherWell'&&f.weaponEnhanced||f.type==='aetherCollapse'&&f.weaponEnhanced)&&f.life>0)){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const target=player.voidWeaponChargedTarget?.hp>0&&!(player.voidWeaponChargedTarget.delusion>0)?player.voidWeaponChargedTarget:enemies.filter(e=>e.hp>0&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b))[0];
    const x=target?.x??player.x,y=target?.y??player.y;
    const radius=[118,132,148,164,184][rank-1]*(1+(player.aetherWellRadiusBonus||0));
    const damage=[2,2.25,2.5,2.75,3][rank-1];
    const duration=2.1+rank*.12;
    // Eventide Array may maintain only one Void Weapon singularity at a time.
    for(let i=skillFx.length-1;i>=0;i--){const fx=skillFx[i];if(fx.type==='aetherWell'&&fx.weaponEnhanced)skillFx.splice(i,1);}
    skillFx.push({
      type:'aetherWell',
      x:Math.max(24,Math.min(W-24,x)),
      y:Math.max(24,Math.min(H-24,y)),
      life:duration,
      max:duration,
      radius,
      color:'#fff0a6',
      damage:player.damage*.18,
      collapseDamage:player.damage*damage*(player.aetherCollapseMult||1),
      tickTimer:.15,
      weaponEnhanced:true
    });
    gainMass();
    sfx('eventide_open',(x-player.x)/CORE_TARGET_RANGE);
    notify(`EVENTIDE ARRAY · SINGULARITY ${rank}/5`);
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
  }else if(player?.voidWeaponPassive==='thunderclap-protocol'&&player.voidWeaponChargedAttack&&core?.id==='flash'){
    const first=player.voidWeaponChargedTarget||getPrimaryAttackTarget();
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const maxJumps=[3,4,5,6,7][rank-1],damage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]),cascadeBonus=[.20,.25,.30,.35,.40][rank-1];
    const hit=new Set();
    let from=first;
    if(first){
      sfx('overload',(first.x-player.x)/CORE_TARGET_RANGE);
      signatures.emit('flash',first,31,player);
      hit.add(first);
      applyDamage(first,damage,'#fff7b0',true,'OVERLOAD CIRCUIT');
      burst(first.x,first.y,'#fff7b0',14);
    }
    for(let n=0;first&&n<maxJumps;n++){
      const next=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&!hit.has(e)&&withinCoreRange(player,e)&&dist(e,from)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(a,from)-dist(b,from))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(blackHole,from)<RICOCHET_LINK_RANGE?blackHole:null);
      if(!next)break;
      if(coreMedia.signatures)signatures.emit('flash',next,25,from,(n+1)*.065);
      else addLightningArc(from,next);
      const jumpDamage=damage*.58*(1+Math.min(3,n+1)*cascadeBonus);
      applyDamage(next,jumpDamage,'#ffe875',true,'OVERLOAD CIRCUIT · CHAIN');
      hit.add(next);
      if(next!==blackHole)burst(next.x,next.y,'#fff4a8',8);
      from=next;
    }
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
  }
  if(nextShootCd!==null&&target&&player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=4)addEnergy(.2);
  if(nextShootCd!==null){
    shootCd=nextShootCd;
    const focus=core.id==='corvus'&&aim?aim:target||aim;
    combatVisuals.shotAngle=Math.atan2(focus.y-player.y,focus.x-player.x);
    combatVisuals.shotStart=combatVisuals.time;
    combatVisuals.shotBlue=firstArc>=0&&lightningArcs[firstArc]?.kind==='charged';
    combatVisuals.kick=Math.max(combatVisuals.kick,.78);
  }
  if(nextShootCd!==null&&echoAttackTarget&&activeCompanion()?.id==='echo'){
    companionCombatState.hitCount=(companionCombatState.hitCount||0)+1;
    const echoDef=getCompanion('echo');
    if(companionCombatState.hitCount>=(echoDef?.passive.attackThreshold||10)){companionCombatState.hitCount=0;triggerEchoHarmonicBurst(echoDef);}
  }
}
