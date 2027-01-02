function enemyContactDamage(e){
  if(!e||!player||player.inv>0||(player.contactInv||0)>0)return;
  // Collision grants a shared 1.5s contact-only grace period for every core.
  player.contactInv=1.5;
  if(!e.isMiniBoss){
    e.contactSwing=.24;
    e.contactAngle=Math.atan2(player.y-e.y,player.x-e.x);
  }
  const roleMultipliers={chaser:1,runner:.78,shooter:.72,tank:1.38,hunter:1.08,artillery:.86,rammer:1.42,warden:1.58,miniboss:1.75};
  let multiplier=roleMultipliers[e.role]??.95;
  if(e.isMiniBoss)multiplier=1.85;
  if(e.role==='rammer'&&(e.chargeTime||0)>0)multiplier=2.05;
  const rawDamage=Math.max(8,Math.round((e.damage||18)*multiplier));
  // Reuse the shared damage pipeline so armor, Aegis Circuit, invulnerability,
  // and Frost/Auralis skill shields all mitigate or absorb the impact.
  damagePlayer(rawDamage*(e.sirenPower??1));
}

// Reservoir applies to damage rewards and Rampage, excluding the HP sacrifice
// from Crimson Surge and healing converted by Blood Conversion.
function grantCombatShield(amount){
  return grantVengeanceShield(amount*(player.vengeanceSanguineReservoir?1.2:1));
}

function tickCrimsonShields(dt){
  if(player.vengeanceUltTimer>0){
    const elapsed=Math.min(player.vengeanceUltTimer,dt);
    player.vengeanceUltTimer-=elapsed;
    player.vengeanceShieldRegenTimer=(player.vengeanceShieldRegenTimer??1)-elapsed;
    while(player.vengeanceShieldRegenTimer<=1e-8){
      player.vengeanceShieldRegenTimer+=1;
      grantCombatShield(player.maxHp*.04);
      player.vengeanceShieldCap=player.vengeanceShieldHp;
      burst(player.x+rand(-player.r,player.r),player.y+rand(-player.r,player.r),'#ff526b',3);
      updateUI();
    }
    if(!player.vengeanceUltTimer){notify('SANGUINE RAMPAGE ENDED');updateUI();}
  }
  // Expire after the final regeneration tick so it cannot leave a permanent shield.
  if(player.vengeanceShieldDuration>0){
    player.vengeanceShieldDuration=Math.max(0,player.vengeanceShieldDuration-dt);
    if(!player.vengeanceShieldDuration){
      player.vengeanceShieldHp=0;
      player.vengeanceShieldCap=0;
      notify('BLOOD SHIELD EXPIRED');
      updateUI();
    }
  }
}

function grantVengeanceShield(amount,pool='vengeanceShieldHp'){
  if(!player||core?.id!=='vengeance')return 0;
  const cap=Math.max(0,player.maxHp*1.5),current=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0),granted=Math.min(Math.max(0,Number(amount)||0),Math.max(0,cap-current));
  player[pool]=Math.max(0,player[pool]||0)+granted;
  return granted;
}

function clampVengeanceShields(){
  if(!player||core?.id!=='vengeance')return;
  const cap=Math.max(0,player.maxHp*1.5),total=Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0);
  if(total>cap){
    let excess=total-cap;
    const blood=Math.min(excess,Math.max(0,player.vengeanceHealingShield||0));
    player.vengeanceHealingShield=Math.max(0,(player.vengeanceHealingShield||0)-blood);
    excess-=blood;
    if(excess>0)player.vengeanceShieldHp=Math.max(0,(player.vengeanceShieldHp||0)-excess);
  }
  player.vengeanceShieldCap=Math.max(0,player.vengeanceShieldHp||0);
}

function companionHealingMultiplier(){
  const companion=activeCompanion();
  return companion?.id==='solace'?companion.passive.incomingHealingMultiplier:1;
}

// Direct heals and repairs still cannot reach Corvus. Gentle Light can
// amplify her own recovery without granting access to outside healing.
function restoreHull(amount){
  if(!player||core?.id==='corvus'||!Number.isFinite(Number(amount)))return 0;
  return applyHullRecovery(Math.max(0,Number(amount))*companionHealingMultiplier());
}

function applyHullRecovery(value,quiet=false){
  if(player.vengeanceBloodConversion&&core?.id==='vengeance'){
    const granted=grantVengeanceShield(value,'vengeanceHealingShield');
    if(granted>0){
      recordCombatMetric('healingReceived',granted);
      floatDamage(player.x,player.y-player.r-12,granted,'#ff7189',false,'BLOOD SHIELD');
      burst(player.x,player.y,'#ff304f',3);
    }
    updateUI();
    return granted;
  }
  const before=player.hp,after=before+value;
  player.hp=Math.min(player.maxHp,after);
  const restored=player.hp-before;
  if(after>player.maxHp)excessHealing(after-player.maxHp);
  if(restored>0&&!quiet){
    for(let i=0;i<Math.min(7,Math.max(3,Math.ceil(restored/4)));i++){
      const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.25;
      pushParticle({x:player.x+Math.cos(a)*rand(5,player.r+5),y:player.y+Math.sin(a)*rand(5,player.r+5),vx:Math.cos(a)*rand(8,32),vy:-rand(24,58),life:rand(.65,1.05),max:1.05,color:'#72ff9b',size:3,glyph:'+'});
    }
    burst(player.x,player.y,'#72ff9b',Math.min(12,Math.max(4,Math.ceil(restored/3))));
  }
  recordCombatMetric('healingReceived',restored);
  if(!quiet)updateUI();
  return restored;
}

function aetherRendAttackMultiplier(target){return 1-Math.min(10,Math.max(0,Number(target?.aetherRendStacks)||0))*.05;}

function hasAetherBlackHoleField(){
  return !!((skillFx||[]).some(fx=>['aetherWell','aetherUltWell','aetherStasis','aetherBlackSun'].includes(fx.type)&&fx.life>0));
}

function hasAetherEventideSingularity(){
  return !!((skillFx||[]).some(fx=>(fx.type==='aetherWell'&&fx.weaponEnhanced||fx.type==='aetherCollapse'&&fx.weaponEnhanced)&&fx.life>0));
}

function damagePlayer(d,enemyHit=true,sourceId){
  if(drill||(survival&&state!=='playing'))return;
  if(blackSunActive())return;
  if(player.inv>0)return;
  const incomingDamage=relicProtection(Math.max(0,Number(d)||0));
  if(incomingDamage<=0)return;
  if(core.id==='corvus'&&enemyHit&&player.veilWindow>0){perfectCounter(sourceId);return;}
  const healthBefore=player.hp;
  beginCompanionIncomingDamage(incomingDamage);
  if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    d=incomingDamage*(1-[.15,.20,.25,.30,.35][rank-1]);
  }else if(core?.id==='vengeance'){
    const missingHpRatio=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const vengeanceReduction=Math.min(.75,missingHpRatio*(.75+.05*Math.min(3,player.vengeanceLastRites||0)));
    d=incomingDamage*(1-vengeanceReduction);
  }else d=incomingDamage;
  if(player.voidWeaponPassive==='general-event-horizon-shell'&&player.hp<player.maxHp*.5)d*=.85;
  if(core.id==='nature'&&player.ascension>=20&&player.natureUltBuffTimer>0)d*=.8;
  const companionMultiplier=companionDamageTakenMultiplier();
  recordCombatMetric('companionDamagePrevented',Math.max(0,d*(1-companionMultiplier)));
  d*=companionMultiplier;
  if(player.keystone>0){
    const blocked=Math.min(d,player.keystone);
    player.keystone-=blocked;
    d-=blocked;
    recordCombatMetric('damageReceived',blocked);
    if(player.keystone<=0)areaStrike(player,148,1.8*weaponPower(),'KEYSTONE','#96fbff');
  }
  const hasSkillShield=(core?.id==='frost'||core?.id==='remielle')&&(player.skillShield||0)>0&&(player.skillShieldHp||0)>0;
  if(hasSkillShield){
    const frostShieldHit=core?.id==='frost';
    const absorbed=Math.min(Math.max(0,d),player.skillShieldHp);
    recordCombatMetric('damageReceived',absorbed);
    if(frostShieldHit){
      const attacker=enemies.filter(e=>e.hp>0&&dist(player,e)<player.r+42+e.r).sort((a,b)=>dist(player,a)-dist(player,b))[0];
      if(attacker){
        attacker.frostStacks=0;
        attacker.frozen=Math.max(attacker.frozen||0,2.2);
        attacker.slow=Math.max(attacker.slow||0,2.2);
        attacker.iced=true;
        burst(attacker.x,attacker.y,'#e8fdff',16);
        notify('CRYO SHIELD COUNTER · ATTACKER FROZEN');
      }
    }
    player.skillShieldHp=Math.max(0,player.skillShieldHp-absorbed);
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#8cecff',false,'SHIELD');
    burst(player.x,player.y,'#8cecff',5);
    if(player.skillShieldHp<=0){player.skillShield=0;notify('CRYO SHIELD BROKEN');burst(player.x,player.y,'#e1ffff',16)}
  }
  if(d>0)d=Math.max(.5,d*(1-Math.min(.7,((player.armor||0)+companionDefenseBonus())/100))*(1-Math.min(.24,(player.aegisCircuit||0)*.08))*(core?.id==='nature'&&player.natureEvergreenCovenant?1-Math.min(.20,natureDrones.filter(drone=>drone.hp>0).length*.04):1));
  if(d>0)d=absorbCompanionShields(d);
  if(d>0&&core.id==='corvus'){
    if(player.path==='Raven Matriarch')d*=1-.02*player.crows;
    if(player.skillActive>0)d*=.6;
    if(enemyHit)rememberWound(Math.min(player.hp,d));
  }
  if(core?.id==='vengeance'&&(player.vengeanceHealingShield||0)>0&&d>0){
    const absorbed=Math.min(d,player.vengeanceHealingShield);
    recordCombatMetric('damageReceived',absorbed);
    player.vengeanceHealingShield-=absorbed;
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#ff7189',false,'BLOOD CONVERSION');
    burst(player.x,player.y,'#ff304f',4);
  }
  if(core?.id==='vengeance'&&(player.vengeanceShieldHp||0)>0&&d>0){
    const absorbed=Math.min(d,player.vengeanceShieldHp);
    recordCombatMetric('damageReceived',absorbed);
    player.vengeanceShieldHp-=absorbed;
    d-=absorbed;
    floatDamage(player.x,player.y-8,absorbed,'#ff526b',false,'BLOOD SHIELD');
    burst(player.x,player.y,'#ff304f',4);
  }
  if(d>0){
    if(core?.id==='frost'&&(player.frostEmergencyShield||0)>0&&(player.frostEmergencyTimer||0)>0){
      const wardAbsorb=Math.min(d,player.frostEmergencyShield);
      player.frostEmergencyShield-=wardAbsorb;
      d-=wardAbsorb;
      recordCombatMetric('damageReceived',wardAbsorb);
      floatDamage(player.x,player.y-10,wardAbsorb,'#baf6ff',false,'WARD');
    }
    if(d>0){
      recordCombatMetric('damageReceived',d);
      player.hp-=d;
      combatVisuals.hullHitStart=combatVisuals.time;
      floatDamage(player.x,player.y,d,'#ff709d',false,'-');
      player.inv=.65;
      if(d>0&&player.emberLastSpark&&player.hp>0&&player.hp<=player.maxHp*.35&&player.skillCooldown>0&&!(relicState().lastSparkCd>0)){
        player.skillCooldown=0;
        relicState().lastSparkCd=30;
        burst(player.x,player.y,'#ff9c65',16);
        notify('LAST SPARK · RING OF FIRE READY');
      }
      const rescue=core.id==='corvus'?0:secondWindHeal(player);
      if(rescue){restoreHull(rescue);burst(player.x,player.y,'#83ffc5',12);}
    }
    if(core?.id==='frost'&&player.hp>0&&player.hp<=player.maxHp*.5&&(player.frostEmergencyCooldown||0)<=0&&(player.frostEmergencyTimer||0)<=0){
      player.frostEmergencyShield=Math.round(player.maxHp*.30);
      player.frostEmergencyTimer=8;
      player.frostEmergencyCooldown=14;
      if(player.glacialBastion)freezeWard();
      skillFx.push({type:'frostEmergencyWard',x:player.x,y:player.y,life:8,max:8,radius:player.r+24});
      burst(player.x,player.y,'#e8fdff',22);
      notify('EMERGENCY WARD · 30% MAX HP · 8s');
    }
  }
  if(player.hp>0){
    if(hasSkillShield&&player.skillShieldHp<=0)sfx('ward_break');
    else sfx(d>0?'damage':'shield');
    // One warning on crossing the threshold, after any automatic rescue.
    if(healthBefore>player.maxHp*.25&&player.hp<=player.maxHp*.25)sfx('hull_low');
  }
  burst(player.x,player.y,core?.id==='frost'&&(player.skillShield||0)>0?'#8cecff':core?.id==='remielle'&&(player.skillShield||0)>0?core.color:'#ff6c9d',12);
  updateUI();
  if(player.hp<=0){
    player.hp=0;
    if(survival){finishSurvival();return;}
    saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);
    persist();
    state='dead';
    sfx('defeat');
    showModal('SIGNAL LOST',`YOU REACHED ROOM ${room}`,'',[{glyph:'↻',title:'NEW RUN',desc:'Choose a core and start over.',action:()=>{run++;start()}}]);
  }
  updateUI()
}
