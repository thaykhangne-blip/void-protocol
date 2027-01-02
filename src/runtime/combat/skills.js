function coreSkillCooldown(){
  return Math.max(5,(core?.id==='corvus'?12:core?.id==='vengeance'?16:core?.id==='ember'?14:core?.id==='frost'?16:core?.id==='remielle'?13:core?.id==='elemental'?Math.max(7,16-(player?.elementalCooldownBonus||0)):core?.id==='nova'?13:11)-(player?.skillLevel||0)*1.5)*cooldownFactor()*(player?.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1)
}

function useCoreSkill(){
  if(!trainingAction("skill")||(drill&&state!=="playing"))return;
  if(state==='paused'&&pausedFrom==='playing'&&player&&core){pendingCoreSkill=true;notify('CORE SKILL QUEUED FOR RESUME');return;}
  if(state!=='playing'||!player||!core)return;
  if(core.id==='nova'&&recastAbility(false))return;
  if(core.id==='nature'){
    const droneCap=player.natureDroneCap||2;
    natureDrones=natureDrones.filter(d=>d.hp>0);
    if(natureDrones.length&&!natureDrones.some(d=>d.type==='support')){
      const promoted=natureDrones[0];
      promoted.type='support';
      promoted.maxHp=droneHull('support');
      promoted.hp=Math.min(promoted.hp,promoted.maxHp);
    }
    player.natureDrones=natureDrones;
    if(natureDrones.length>=droneCap){
      if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}
      player.natureDroneCharges--;
      player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;
      const eligible=natureDrones.filter(d=>d.hp>0);
      eligible.forEach(d=>{d.empowerTimer=12;});
      burst(player.x,player.y,'#baffc5',24);
      if(player.voidWeaponPassive==='general-axiom-engine')player.axiomTime=3;
      combatVisuals.cast(core.id,player);
      castExclusive('E');
      playCoreSound(core.id,'skill');
      notify('VERDANT RESONANCE · DRONE DAMAGE +25% · HEALING +25% · 12s');
      updateUI();
      return;
    }
    if((player.natureDroneCharges||0)<=0){indicateUnavailable(hud.skillHud);return;}
  }
  if(core.id!=='nature'&&(player.skillCooldown||0)>0){indicateUnavailable(hud.skillHud);return;}
  if(core.id==='remielle'&&(player.skillActive||0)>0){restorePhaseFlowStats();}
  const lv=player.skillLevel||0;
  if(core.id==='nature'){player.skillCooldown=0;player.natureDroneCooldown=0;}else player.skillCooldown=coreSkillCooldown();
  player.skillActive=core.id==='nature'?0:core.id==='ember'?5.5+lv*1.25:core.id==='frost'?12:core.id==='remielle'?6.5+lv*1.1+(player.phaseFlowBonus||0)+(player.phaseFlowDuration||0)*.8+(player.remielleSkillRelic||0)*.7:core.id==='elemental'?0:core.id==='flash'?8:core.id==='vengeance'?8:core.id==='nova'?10:0;
  player.skillRingTick=0;
  const skillEnergy=15;
  addEnergy(skillEnergy);
  notify(`CORE SKILL · +${skillEnergy} ENERGY`);
  drill?.record("skill");
  if(player.voidWeaponPassive==='general-axiom-engine')player.axiomTime=3;
  combatVisuals.cast(core.id,player);
  playCoreSound(core.id,'skill');
  if(core.id==='corvus')castRavenVeil();
  else if(core.id==='vengeance'){
    const bloodCost=Math.round(player.hp*.30);
    if(player.voidWeaponPassive==='blood-dividend'){
      const rank=player.voidWeaponRank||1;
      player.reprisalFloor=Math.max(0,2*player.hp/player.maxHp-1)*(.4+.1*rank);
      player.reprisalTime=6;
    }
    const spent=Math.min(player.hp-1,bloodCost);
    player.hp-=spent;
    addDebt(Math.ceil(100*spent/player.maxHp));
    player.bloodlettingTimer=12;
    player.skillActive=12;
    player.skillCooldown=16*cooldownFactor()*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1);
    const shieldRequested=Math.round(player.maxHp*.30*1.30+(player.path==='Bloodguard'?spent*.5:0));
    const shieldGain=grantVengeanceShield(shieldRequested);
    player.vengeanceShieldCap=player.vengeanceShieldHp;
    player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,12);
    burst(player.x,player.y,'#ff304f',28);
    burst(player.x,player.y,'#ff9baf',14);
    notify(`CRIMSON SURGE · -${spent} HP · +${shieldGain} SHIELD · BASIC ATTACK +${Math.round(20+40*(1-player.hp/player.maxHp))}% · 12s`);
    updateUI();
  }
  else if(core.id==='elemental'){
    player.elementalEmpowerTimer=10;
    relicState().shell=!!player.chromaticShell;
    burst(player.x,player.y,'#ffffff',26);
    for(let i=0;i<ELEMENTAL_CORE_ELEMENTS.length;i++){
      const prism=ELEMENTAL_CORE_ELEMENTS[i],angle=i*Math.PI*2/ELEMENTAL_CORE_ELEMENTS.length;
      burst(player.x+Math.cos(angle)*16,player.y+Math.sin(angle)*16,prism.color,10);
    }
    notify('ELEMENTAL CONVERGENCE · 10s');
  }
  else if(core.id==='ember'){notify(`RING OF FIRE · ${player.skillActive.toFixed(1)}s`);}
  else if(core.id==='frost'){
    player.skillActive=12+(player.frostSkillRelic||0)*.7;
    player.frostEmpowerTimer=player.skillActive;
    player.frostBaseFireRate??=player.fireRate;
    player.fireRate=player.frostBaseFireRate*1.65;
    burst(player.x,player.y,'#e8fdff',24);
    notify(`CRYSTAL ASCENDANCY · +65% ATK SPEED · ${player.skillActive.toFixed(1)}s`);
  }
  else if(core.id==='nature'){
    const droneCap=player.natureDroneCap||2;
    player.natureDroneCharges--;
    player.natureDroneChargeTimer=player.natureDroneCharges<Math.min(2,droneCap)?12:0;
    const haveSupport=natureDrones.some(d=>d.type==='support'&&d.hp>0);
    const type=haveSupport?'dps':'support';
    natureDrones.push({type,x:player.x+(type==='support'?-20:20),y:player.y-16,hp:droneHull(type),maxHp:droneHull(type),angle:rand(0,6.28),attackTimer:.25,healTimer:1,life:Infinity,boost:0});
    player.natureDrones=natureDrones;
    burst(player.x,player.y,'#70e58a',14);
    notify(type==='support'?'SUPPORT DRONE DEPLOYED':'ATTACK DRONE DEPLOYED');
  }else if(core.id==='flash'){
    const stunDuration=(2.8+lv*.45)*(1+(player.flashStunDurationBonus||0));
    const targets=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)).sort((a,b)=>dist(player,a)-dist(player,b));
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole))targets.unshift(blackHole);
    targets.length=Math.min(3,targets.length);
    if(targets.length){
      player.inv=Math.max(player.inv,.45);
      if(player.flashStaticOverload)restoreHull(3*targets.length);
      if(player.stormChaser){
        const cap=dashChargeCapacity();
        player.dashCharges=Math.min(cap,(player.dashCharges||0)+1);
        if(player.dashCharges>=cap)dashCooldown=0;
      }
    }
    for(const e of targets){
      addLightningArc(player,e,'shock');
      if(e!==blackHole)e.stunned=Math.max(e.stunned||0,stunDuration);
      e.stunDamageTaken=1.25;
      applyDamage(e,player.damage*(e===blackHole?2.4:.9)*(1+lv*.18),'#ffe875',true,'STATIC SHOCK');
      burst(e.x,e.y,'#fff8c2',12);
    }
    notify(`STATIC SHOCK · STUNNED TARGETS TAKE 25% MORE DAMAGE`);
  }
  else if(core.id==='remielle'){
    player.phaseFlowTick=.12;
    player.inv=Math.max(player.inv,.25);
    player.phaseFlowBaseCrit=null;
    player.phaseFlowBaseRate=player.fireRate;
    player.phaseFlowBaseSpeed=null;
    player.phaseFlowCritBonus=0;
    player.fireRate*=1.25;
    player.skillShield=player.skillActive;
    player.skillShieldMax=Math.round(player.maxHp*.25);
    player.skillShieldHp=player.skillShieldMax;
    burst(player.x,player.y,core.color,22);
    notify(`PRISM FLIGHT · +25% SPEED · SHIELD ${player.skillShieldMax}`,2);
  }
  else if(core.id==='nova'){
    const x=player.x,y=player.y;
    const radius=(142+lv*10)*(1+(player.aetherWellRadiusBonus||0));
    const stasisBonus=Math.min(1.8,player.aetherStasisBonus||0),wellDurationBonus=Math.min(2.4,player.aetherWellDurationBonus||0);
    skillFx.push({
      type:'aetherStasis',
      x,
      y,
      originX:x,
      originY:y,
      vx:0,
      vy:0,
      life:10+stasisBonus+wellDurationBonus,
      max:10+stasisBonus+wellDurationBonus,
      radius,
      color:'#fff0a6',
      damage:player.damage*(.20+lv*.045),
      collapseDamage:player.damage*(1.15+lv*.20)*(player.aetherCollapseMult||1),
      tickTimer:.2,
      phase:'stasis',
      weaponEnhanced:false,
      stasisBonus,
      wellDurationBonus
    });
    burst(x,y,'#fff0a6',24);
    burst(x,y,'#08070a',12);
    notify('EVENT HORIZON · RECAST E TO LAUNCH',2);
  }
  castExclusive('E');
  updateUI();
}

function shatterCrystalArrow(target,arrow){
  skillFx.push({type:'frostEmpoweredBurst',x:target.x,y:target.y,life:.32,max:.32,radius:34});
  const damage=arrow.damage*(player.voidWeaponPassive==='stillpoint' ? .50 : .45);
  for(const nearby of enemies){
    if(nearby===target||nearby.hp<=0||dist(target,nearby)>(nearby.r||8)+68)continue;
    applyDamage(nearby,damage,'#baf6ff',false,'CRYSTAL SPLINTER',true);
    nearby.slow=Math.max(nearby.slow||0,1.4);
    nearby.frostStacks=Math.min(5,(nearby.frostStacks||0)+1);
  }
}

function snowstormPulseDamage(){
  return player.damage*(.34+(player.ultLevel||0)*.08)*(player.frostStormPower||1);
}

function tickSnowstorm(dt){
  const elapsed=Math.min(player.frostStormTimer,dt);
  player.frostStormTimer-=elapsed;
  player.frostStormTick=(player.frostStormTick||0)+elapsed;
  // One pulse per second, even when the last frame crosses the expiry boundary.
  while(player.frostStormTick>=1-1e-8){
    player.frostStormTick=Math.max(0,player.frostStormTick-1);
    const damage=snowstormPulseDamage();
    for(const e of enemies){
      if(e.hp>0&&!e.inactive)applyDamage(e,damage,'#dffbff',false,'SNOWSTORM');
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0)applyDamage(blackHole,damage,'#dffbff',false,'SNOWSTORM');
  }
  if(player.frostStormTimer<1e-8)player.frostStormTimer=0;
}

function applyAetherPulse(target,damage,tag){
  applyDamage(target,damage,'#fff0a6',false,tag);
  if(player.aetherSlowFieldRank>0)target.aetherFieldSlowTimer=1.2;
}

function enemyMoveFactor(e,dt){
  // Aether's field slow has its own duration. Do not replace stronger Chill or roots.
  if(e.aetherFieldSlowTimer>0)e.aetherFieldSlowTimer=Math.max(0,e.aetherFieldSlowTimer-dt);
  if(e.frozen>0||e.stunned>0||e.vineBound>0)return 0;
  if(e.slow>0)return .55;
  if(core?.id==='corvus'&&skillFx.some(f=>f.type==='shadowField'&&f.life>0&&dist(e,f)<=f.radius+(e.r||0)))return .7;
  if(e.aetherFieldSlowTimer>0)return .8;
  return survival?.event?.haste??(survival?.event?.kind==='rush'?1.2:1);
}
