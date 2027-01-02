function enemyDamageFactor(target){
  // Direct hits, burn and Flash links each apply this factor once per victim.
  const exposure=target.falseSignal>0?getCompanion('siren').basicAttack.bossVulnerability:0;
  return (1-enemyDefense(target)/100)*(1+exposure);
}

function tickEnemyBurn(e,dt){
  e.burn-=dt;
  const dps=(e.burnDps||8)*Math.max(1,e.burnStacks||1);
  if(e.burn<=0){e.burnStacks=0;e.burnDps=0;}
  // Existing burns keep counting down without banking ticks for later.
  if(e.delusion>0){e.burnPending=0;return;}
  const dot=dps*dt*enemyDamageFactor(e)*(1+(player.voidWeaponDamageBonus||0));
  const effective=Math.min(Math.max(0,e.hp),dot);
  trackDamage(effective,'BURN');
  recordCombatMetric('damageDealt',effective);
  e.hp-=dot;
  if(core?.id==='corvus')corvusLifesteal(effective);
  e.burnPending=(e.burnPending||0)+dot;
  e.burnTick=(e.burnTick||0)-dt;
  if(e.burnTick<=0){floatDamage(e.x,e.y,e.burnPending,'#ff9c65',false,'BURN');e.burnPending=0;e.burnTick=.28;}
  e.burnFx=(e.burnFx||0)-dt;
  if(e.burnFx<=0){
    e.burnFx=.12;
    burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ff6b32',2);
    if(Math.random()<.65)burst(e.x+rand(-e.r,e.r),e.y-e.r,'#ffc45c',1)
  }
}

function applyRend(target,stacks){
  target.aetherRendStacks=Math.min(10,(target.aetherRendStacks||0)+stacks);
  if(Number.isFinite(target.damage)){
    if(!Number.isFinite(target.aetherBaseDamage))target.aetherBaseDamage=target.damage;
    target.damage=target.aetherBaseDamage*(1-target.aetherRendStacks*.05);
  }
}

function applyDamage(target,amount,color,allowCrit=true,tag='',forceCrit=false,projectile=null){
  if(!target||amount<=0)return 0;
  // Only enemy-on-enemy hits bypass Delusion. Stop before shields, on-hit
  // effects, damage statistics or lifesteal can register a player hit.
  if(target.delusion>0&&tag!=='COMPANION FALSE ORDERS')return 0;
  // Concealment breaks lock-on. A projectile or area effect can still connect.
  if(target.inactive&&target.role!=='mimic'&&target.role!=='stalker')return 0;
  const appliesAetherRend=/AETHER|BLACK SUN|SINGULARITY SHARD|EVENTIDE ARRAY/i.test(String(tag||''))||(core?.id==='nova'&&target===blackHole);
  if(appliesAetherRend)applyRend(target,player?.aetherRendPulseBonus&&/GRAVITY|STASIS|BLACK SUN/i.test(String(tag||''))?2:1);
  let multiplier=getCompanionDamageAmplification(target,performance.now());
  const isCompanionDamage=String(tag||'').startsWith('COMPANION ');
  if(!isCompanionDamage){
    if((target.echoMarkUntil||0)>performance.now())multiplier*=1.10;
    if(activeCompanion()?.id==='echo'&&(companionCombatState.signatureTimer||0)>0)multiplier*=1.15;
  }
  if((target.aetherRendStacks||0)>0)multiplier*=1+(target.aetherRendStacks||0)*.05;
  if(player?.voidWeaponPassive==='blood-dividend'){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const health=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const cap=[.50,.60,.70,.80,.90][rank-1];
    const bonus=health<.5?[.20,.25,.30,.35,.40][rank-1]:(health-.5)*2*cap;
    multiplier*=1+(player.reprisalTime>0?Math.max(bonus,player.reprisalFloor):bonus);
  }
  if(player?.voidWeaponPassive==='verdant-covenant'){
    const activeDrones=Math.min(4,natureDrones.filter(d=>d.hp>0).length);
    multiplier*=1+activeDrones*([.04,.045,.05,.055,.06][(player.voidWeaponRank||1)-1]||.04);
  }
  if(player?.voidWeaponPassive==='stillpoint'&&(target.frozen||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);
  if(player?.voidWeaponPassive==='cinder-oath'&&(target.burn||0)>0)multiplier*=1+([.25,.30,.35,.40,.45][(player.voidWeaponRank||1)-1]||.25);
  if(player?.voidWeaponPassive==='prism-paradox'){
    const effectNames=Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name);
    const effectCount=Math.min(3,new Set(effectNames).size);
    if(effectCount)multiplier*=1+effectCount*([.065,.08,.095,.11,.125][(player.voidWeaponRank||1)-1]||.065);
  }
  if(target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0)multiplier*=.20;
  if((target.stunned||0)>0)multiplier*=(target.stunDamageTaken||1.25)*(core?.id==='flash'?1+(player?.flashStunDamageBonus||0):1);
  const activeElementCount=core?.id==='elemental'?Object.values(target.elementalEffects||{}).filter(remaining=>remaining>0).length:0;
  if(core?.id==='nature'){
    const activeDrones=Math.min(4,natureDrones.filter(d=>d.hp>0).length);
    if(activeDrones)multiplier*=1+.04*activeDrones;
    if(player?.natureEvergreenCovenant&&activeDrones)multiplier*=1+.06*activeDrones;
  }
  if(core?.id==='flash'&&(target.flashUltVulnerabilityUntil||0)>performance.now()&&/(SOLAR|FLARE|SNOWSTORM|RADIANT FINALE|VERDANT OVERDRIVE|THUNDERFIELD|PRISMATIC CATACLYSM|BLACK SUN|PHASE NOVA|VOIDFLARE|VOID BURST)/i.test(String(tag)))multiplier*=1.25;
  if(core?.id==='frost'&&player?.shatterglass&&target.slow>0)multiplier*=1.15;
  if(core?.id==='ember'&&player?.infernoCrown&&target.burn>0)multiplier*=1.2;
  if((core?.id==='nova'||core?.id==='elemental')&&target.novaVuln>0)multiplier*=1.2;
  if(core?.id==='nova'&&player?.aetherOrbitalResonance&&skillFx.some(fx=>['aetherWell','aetherStasis','aetherBlackSun','aetherUltWell'].includes(fx.type)&&fx.life>0&&dist(target,fx)<(fx.radius||0)))multiplier*=1.15;
  if(core?.id==='ember'&&player?.cinderMark&&(target.burn||0)>0)multiplier*=1.18;
  if(core?.id==='frost'&&player?.shatterProtocol){if((target.frozen||0)>0)multiplier*=1.25;else if((target.slow||0)>0)multiplier*=1.10;}
  if(core?.id==='frost'&&player?.frostFractureBonus&&(target.frozen||0)>0)multiplier*=1+player.frostFractureBonus;
  if(core?.id==='remielle'&&player?.prismatic&&(target.lumineStacks||0)>0)multiplier*=1.15;
  if(player?.lastStand>0&&player.hp<=player.maxHp*.35)multiplier*=1+.15*Math.min(2,player.lastStand);
  if((player?.dashMomentumTimer||0)>0&&(player?.phaseMomentumRank||0)>0)multiplier*=1+.10*Math.min(2,player.phaseMomentumRank);
  if((player?.singularityHunter||0)>0&&(target===blackHole||target.isMiniBoss||target.isFinalBoss))multiplier*=1+.12*Math.min(3,player.singularityHunter);
  // Give Flash a way to spend chain power on an isolated objective.
  if(core?.id==='flash'&&tag==='LIGHTNING'&&(target===blackHole||target.isMiniBoss||target.isBoss)&&
    !enemies.some(e=>e!==target&&e.hp>0&&dist(e,target)<=160))multiplier*=1.45;
  const blade=core?.id==='vengeance'&&String(tag).startsWith('CRIMSON REAVER');
  const harvest=blade?Math.min(3,player.vengeanceRedHarvest||0):0;
  if(harvest)multiplier*=1+.18*harvest;
  if(blade&&player.bloodlettingTimer>0){
    const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    multiplier*=1.20+.4*missing;
  }
  let prismEffectNames=player?.voidWeaponPassive==='prism-paradox'?Object.entries(target.elementalEffects||{}).filter(([name,remaining])=>remaining>0).map(([name])=>name):[];
  const prismEffectCount=new Set(prismEffectNames).size;
  const prismThreshold=[3,3,2,2,2][Math.max(1,Math.min(5,player?.voidWeaponRank||1))-1];
  const prismDetonation=!(target.detonationCd>0)&&player?.voidWeaponPassive==='prism-paradox'&&prismEffectCount>=prismThreshold&&!/PRISMATIC DETONATION|THERMAL SHOCK|SUPERCONDUCT|WILDFIRE|OVERGROWTH|^CATACLYSM|REACTION ECHO/.test(tag);
  if(prismDetonation)target.detonationCd=2.5;
  const finisher=player?.vengeanceRuthlessPursuit&&tag==='CRIMSON REAVER'&&target.bleedDuration>0&&target.hp<target.maxHp*.3;
  const crit=!!forceCrit||!!finisher||(allowCrit&&Math.random()<(player?.critChance??.12));
  target.lastHitWasCrit=crit;
  if(crit&&player.criticalBattery&&!(player.batteryCd>0)&&!blackSunActive()){
    energy=Math.min(100,energy+2*Math.min(3,player.criticalBattery));
    player.batteryCd=.4;
  }
  if(crit&&player.flashStaticRecall&&tag==='LIGHTNING'){
    player.skillCooldown=Math.max(0,player.skillCooldown-.8);
    if(!(relicState().recallCd>0)){
      const other=nearestRelicTarget(target,160);
      if(other){
        relicState().recallCd=.8;
        addLightningArc(target,other,'chain');
        dashEffect('flash',other,24);
        applyDamage(other,player.damage*.55,'#fff399',false,'STATIC RECALL');
      }
    }
  }
  if(player.closeQuarters&&dist(player,target)<=110)multiplier*=1+.12*player.closeQuarters;
  if(player.natureThornWeave&&target.vineBound>0){
    multiplier*=1.18;
    if(!isCompanionDamage&&!(relicState().thornCd>0)){
      relicState().thornCd=1;
      dashEffect('nature',target,68);
      for(const e of enemies)if(e!==target&&e.hp>0&&dist(e,target)<=68){
        applyDamage(e,player.damage*.5,'#a2ff90',false,'THORN WEAVE');
      }
    }
  }
  if(player.prismCrossfade&&activeElementCount>=2)multiplier*=1.22;
  if(player.aetherTidalLock&&tag==='AETHER TWIN BEAM'&&target.aetherRendStacks>=5){
    multiplier*=1.25;
    if(!(relicState().tidalCd>0)){
      player.skillCooldown=Math.max(0,(player.skillCooldown||0)-.5);
      relicState().tidalCd=1;
      dashEffect('nova',target,84);
      for(const e of enemies)if(e!==target&&e.hp>0&&dist(e,target)<=84)applyRend(e,1);
    }
  }
  if(player.stillwaterFocus&&projectile?.type==='ice'){
    multiplier*=1+.05*player.stillwaterFocus*(target.frozen>0?5:Math.min(5,target.frostStacks||0));
  }
  let critDamageMultiplier=player?.critDamage??1.8;
  if(crit&&core?.id==='frost'){
    const frozenCount=enemies.filter(enemy=>enemy.hp>0&&(enemy.frozen||0)>0).length+(blackHole&&!blackHole.inactive&&blackHole.hp>0&&(blackHole.frozen||0)>0?1:0);
    // Frost and Stillpoint each grant 12 percentage points per frozen enemy.
    critDamageMultiplier+=Math.min(6,frozenCount)*(player.voidWeaponPassive==='stillpoint' ? .24 : .12);
  }
  if(crit&&core?.id==='ember'&&(target.burn||0)>0)critDamageMultiplier+=.25+Math.max(1,level)*.01;
  if(crit&&core?.id==='elemental'&&activeElementCount>0)critDamageMultiplier*=1+.08*Math.min(5,activeElementCount);
  if(crit&&core?.id==='nova'&&tag==='AETHER')critDamageMultiplier+=player?.novaLaserCritBonus||0;
  if(!isCompanionDamage){
    if(crit&&player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=3)critDamageMultiplier+=.05;
    multiplier*=(1+(player.voidWeaponDamageBonus||0))*generalHitBonus(target,crit);
    if(player.path==='Bloodlust'&&player.ascension>=15&&blade&&player.hp<player.maxHp*.5)multiplier*=1+(player.debt||0)*.005;
    if(player.path==='Oblivion'&&/COLLAPSE|SINGULARITY DETONATION/.test(tag))multiplier*=1.2;
  }
  if(target.exposed>0)multiplier*=1.2;
  const impact=amount*multiplier*(crit?critDamageMultiplier:1);
  const dealt=impact*enemyDamageFactor(target);
  let remaining=dealt;
  if(target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)<=0){
    target.breakHp=Math.max(0,(target.breakHp??target.breakMaxHp)-amount*(crit?(player?.critDamage??1.8):1));
    if(target.breakHp<=0){
      target.breakStun=4.5;
      target.breakFlash=1.2;
      target.breakHp=0;
      target.stunned=4.5;
      target.stunDamageTaken=1;
      burst(target.x,target.y,'#ffffff',46);
      skillFx.push({type:'bossShieldPulse',x:target.x,y:target.y,life:1.1,max:1.1,radius:112,color:'#ffffff'});
      sfx('guard_break');
      notify('BREAK STUN · BOSS VULNERABLE');
    }
  }
  const bossBroken=target===blackHole&&target.isFinalBoss&&!target.hollowSun&&(target.bossPhase||1)===2&&(target.breakStun||0)>0;
  if((target.shieldHp||0)>0&&!bossBroken){
    const absorbed=Math.min(target.shieldHp,remaining);
    target.shieldHp-=absorbed;
    remaining-=absorbed;
    if(absorbed>0&&target.shieldHp===0)sfx('aegis_down',(target.x-player.x)/CORE_TARGET_RANGE);
    if(absorbed>0)floatDamage(target.x,target.y,absorbed,'#9f9cff',false,'SHIELD',target);
  }
  const actualHpDamage=Math.max(0,Math.min(Math.max(0,target.hp),remaining));
  recordCombatMetric('damageDealt',actualHpDamage+Math.max(0,dealt-remaining));
  if(String(tag).startsWith('COMPANION '))recordCombatMetric('companionDamageDealt',Math.max(0,actualHpDamage+Math.max(0,dealt-remaining)));
  const applied=actualHpDamage+Math.max(0,dealt-remaining);
  trackDamage(applied,tag,projectile);
  target.hp-=remaining;
  if(harvest){
    // Only actual damage to hull or shields counts. Overkill never grants shield.
    const damageDealt=actualHpDamage+Math.max(0,dealt-remaining);
    grantCombatShield(damageDealt*.02*harvest);
  }
  if(!isCompanionDamage&&dealt>0){
    if(allowCrit||crit||projectile){
      const angle=impactAngle(target,player,projectile);
      if(allowCrit||crit)sfx(crit?'crit':'hit',(target.x-player.x)/CORE_TARGET_RANGE);
      combatVisuals.contact(target,player,crit,color||core?.color,angle,remaining===0);
      // Damage ticks and blocked hits never push. Twin beams already knock back.
      if(actualHpDamage>0&&target!==blackHole&&!drill&&roomType!=='lockdown'&&tag!=='AETHER TWIN BEAM'){
        pushOnHit(target,angle,crit,actualHpDamage);
      }
    }
    // Match only the primary impact. Splash and damage ticks share its sound.
    const passive=player?.voidWeaponPassive;
    if(passive&&tag){
      const pan=(target.x-player.x)/CORE_TARGET_RANGE;
      if(passive==='cinder-oath'&&tag==='INFERNAL BARRAGE')sfx('cinder_burst',pan);
      if(passive==='stillpoint'&&tag==='GLACIAL SHATTER')sfx('ice_shatter',pan);
      if(passive==='verdant-covenant'&&tag==='PREDATORY BLOOM')sfx('bloom',pan);
      if(passive==='blood-dividend'&&tag==='CRIMSON REAVER'&&player.hp!==player.maxHp*.5)sfx('blood_pulse',pan);
    }
    if(!signatures.hit(player,core?.id,target,tag)){
      const effect=core?.id==='flash'&&color===FLASH_BLUE?'flashBlue':core?.id;
      combatVisuals.hit(effect,target,crit,tag);
    }
  }
  floatDamage(target.x,target.y,remaining,color||core?.color||'#eaf5ff',crit,tag,target);
  if(crit)burst(target.x,target.y,color||core?.color||'#fff',5);
  if(core?.id==='flash'&&player?.flashLinkTimer>0&&!String(tag).startsWith('LINK SHARE')){
    const group=target.flashLinkGroup||[];
    for(const linked of enemies){
      if(linked!==target&&linked.hp>0&&!(linked.delusion>0)&&linked.flashLinkedUntil>0&&group.includes(linked.id??linked.flashLinkId)){
        // Share the original hit. Each hull mitigates its portion once.
        const share=Math.min(linked.hp,impact*.42*enemyDamageFactor(linked));
        trackDamage(share,'LINK SHARE');
        recordCombatMetric('damageDealt',share);
        linked.hp-=share;
        floatDamage(linked.x,linked.y,share,'#ffe875',false,'LINK SHARE',linked);
        addLightningArc(target,linked);
      }
    }
  }
  if(applied>0&&!isCompanionDamage){
    if(core?.id==='corvus')corvusLifesteal(applied);
    if(player.voidWeaponPassive==='general-singularity-forge')stackForge(target,tag,projectile);
    if(projectile?.natureDroneShot&&player.sporeBurst){
      const state=relicState();
      state.spores=((state.spores||0)+1)%4;
      if(!state.spores)areaStrike(target,90,.55,'SPORE BURST');
    }
    ascendedHit(target,tag,projectile);
    target.lastHitWasCrit=crit;
  }
  if(prismDetonation){
    sfx('prism_burst',(target.x-player.x)/CORE_TARGET_RANGE);
    const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
    const detonationDamage=player.damage*([1.5,1.75,2,2.25,2.5][rank-1]);
    const spreadRange=82,spectrumTint='#899aff';
    const spreadTargets=enemies.filter(nearby=>nearby!==target&&nearby.hp>0&&dist(nearby,target)<=spreadRange);
    if(coreMedia.signatures){
      signatures.emit('elemental',target,46);
      for(let i=0;i<Math.min(6,spreadTargets.length);i++)signatures.emit('elemental',spreadTargets[i],19,target);
    }else skillFx.push({type:'prismDetonation',x:target.x,y:target.y,life:.32,max:.32,radius:spreadRange,color:spectrumTint,targets:spreadTargets.slice(0,6).map(nearby=>({x:nearby.x,y:nearby.y}))});
    ultFx.push({type:'shockwave',x:target.x,y:target.y,r:4,maxR:spreadRange,life:.3,max:.3,color:spectrumTint});
    if(target.hp>0)applyDamage(target,detonationDamage,spectrumTint,false,'PRISMATIC DETONATION');
    for(const nearby of spreadTargets){
      for(const effectName of prismEffectNames){if(!(nearby.elementalEffects||{})[effectName])addElementalEffect(nearby,effectName);}
      burst(nearby.x,nearby.y,spectrumTint,3);
      if(!coreMedia.signatures)skillFx.push({type:'prismDetonationHit',x:nearby.x,y:nearby.y,life:.28,max:.28,color:spectrumTint});
    }
    burst(target.x,target.y,'#fff0ff',8);
  }
  return dealt
}
