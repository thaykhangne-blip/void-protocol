let ultimateCinematic=null;
function castUltimate(){
  if(!trainingAction("ultimate"))return;
  if(state!=='playing'||!player||!core)return;
  if(!ultimateCinematic&&recastAbility(true))return;
  if(energy<100||blackSunActive()){indicateUnavailable(hud.ultimateHud);return;}
  if(ultimateCinematic)return;
  movement.fire=null;
  ultimateCinematic={timer:1.7,duration:1.7};
  playCoreSound(core.id,'charge');
}
function endUltimateCinematic(){audio.stopCharge();ultimateCinematic=null;}
function resolveUltimateCast(){
  if(state!=='playing'||!player||!core)return;
  const minimum=100;
  if(energy<minimum){indicateUnavailable(hud.ultimateHud);return;}
  playCoreSound(core.id,'ultimate');
  const spent=energy;
  energy=Math.min(100,(player.afterglowCapacitor||0)*8);
  ascendedUltimate();
  const lv=ultLevel,energyPower=(.65+spent/100)*(1+lv*.18),center={x:player.x,y:player.y},ultRange=Math.min(520,Math.max(340,Math.min(W,H)*.55));
  const inUltRange=target=>!!target&&dist(center,target)<=ultRange+(target.r||0);
  drill?.record("ultimate");
  combatVisuals.cast(core.id,player,true,ultRange);
  const fxColor=core.id==='ember'?'#ff9c65':core.id==='frost'?'#8cecff':core.id==='remielle'?'#ff9ed8':'#c18aff';
  if(core.id==='ember'){
    const dmg=(50+lv*18)*energyPower*(1+lv*.14);
    for(let i=0;i<enemies.length;i++){
      const e=enemies[i];
      if(e.hp<=0||!inUltRange(e))continue;
      applyDamage(e,dmg, '#ff9c65',true,'SOLAR');
      e.burn=Math.max(e.burn||0,3.1+lv*.35);
      e.burnDps=Math.max(e.burnDps||0,(12+lv*3)*(player.burnMult||1));
      e.burnFx=0;
      e.burnTick=0;
      e.burnPending=0;
    }
    if(blackHole&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,dmg,'#ff9c65',true,'FLARE');}
    notify(`SOLAR FLARE · ${spent} ENERGY CONSUMED`);
  }else if(core.id==='frost'){
    player.frostStormTimer=8;
    player.frostStormTick=0;
    player.frostIcicleAngle=0;
    player.frostStormPower=energyPower;
    player.ultLevel=lv;
    player.inv=Math.max(player.inv,.45);
    burst(player.x,player.y,'#8cecff',42);
    burst(player.x,player.y,'#e8fdff',24);
    const tickDmg=snowstormPulseDamage();
    for(const e of enemies){
      if(e.hp>0&&!e.inactive&&(e.isMiniBoss||e.isBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss')){
        applyDamage(e,tickDmg,'#dffbff',true,'SNOWSTORM IMPACT');
      }
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0)applyDamage(blackHole,tickDmg,'#dffbff',true,'SNOWSTORM IMPACT');
    notify(`SNOWSTORM · 8s DAMAGE OVER TIME · THEN GLOBAL FREEZE · ${spent} ENERGY CONSUMED`);
  }else if(core.id==='remielle'){
    // Snapshot the field before the five new zones exist. The signature boosts
    // stored Void Bursts only, and its fifth crystal is independent of the core cap.
    const flares=player.voidflares||0;
    const crystals=featherTraps.filter(f=>!f.hit&&f.life>0).length;
    const lightCrystalCount=Math.min(4,crystals);
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const afterimage=player.voidWeaponPassive==='last-light-first-dawn'
    ? 1+Math.min(5,crystals)*[.08,.10,.12,.14,.16][rank-1] : 1;
    const dmg=player.damage*(player.path==='Radiance'?1+.12*flares:1)*(.92+lv*.24)*energyPower*(1+lv*.08)*(1+lightCrystalCount*.12);
    const flareDps=player.damage*(player.path==='Radiance'&&player.ascension>=15?1+.1*lightCrystalCount:1)*(.22+lv*.04)*flares*energyPower*(1+lightCrystalCount*.12)*afterimage;
    player.voidflares=player.dawnAfterimage?1:0;
    burst(player.x,player.y,'#ff9ed8',30);
    burst(player.x,player.y,'#fff0fa',16);
    ultFx.push({x:player.x,y:player.y,r:125+lv*12,life:.45,max:.45,color:'#ff9ed8'});
    const ultimateCrystalCount=5,candidates=[...enemies.filter(e=>e.hp>0&&inUltRange(e)),...(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole)?[blackHole]:[])].sort((a,b)=>dist(player,a)-dist(player,b));
    for(let i=0;i<ultimateCrystalCount;i++){
      const target=candidates.length?candidates[i%candidates.length]:null,angle=(Math.PI*2*i/ultimateCrystalCount)+rand(-.12,.12),spread=target?30:0,angleFallback=rand(0,Math.PI*2),fallbackX=Math.max(28,Math.min(W-28,player.x+Math.cos(angleFallback)*rand(90,230))),fallbackY=Math.max(28,Math.min(H-28,player.y+Math.sin(angleFallback)*rand(70,180))),shardX=target?Math.max(28,Math.min(W-28,target.x+Math.cos(angle)*spread)):fallbackX,shardY=target?Math.max(28,Math.min(H-28,target.y+Math.sin(angle)*spread)):fallbackY;
      featherTraps.push({
        x:player.x,
        y:player.y,
        originX:player.x,
        originY:player.y,
        destinationX:shardX,
        destinationY:shardY,
        launchElapsed:0,
        launchDuration:.38,
        age:0,
        life:8,
        damage:player.damage*.65,
        homing:false,
        targetId:null,
        targetCore:false,
        targetRef:null,
        hit:false,
        fromUltimate:true,
        finaleSet:flares>=4&&player.ascension>=20?player.finaleSet:0,
        crystalZone:true,
        zoneAge:0,
        zoneTick:.5,
        zoneRadius:58,
        targetedOnCast:!!target
      });
    }
    for(const e of enemies){
      if(e.hp<=0||!inUltRange(e))continue;
      applyDamage(e,dmg,'#ff9ed8',true,'RADIANT FINALE');
      e.voidflareDotTimer=8;
      e.voidflareDotDps=flareDps;
      e.voidflareDotTick=0;
      e.lumineStacks=0;
      e.lumineTimer=0;
      burst(e.x,e.y,'#ffd8f0',8);
      skillFx.push({type:'lightLance',x:player.x,y:player.y,tx:e.x,ty:e.y,life:.18,max:.18,radius:e.r+8,color:'#ff9ed8'});
    }
    if(blackHole&&!blackHole.inactive&&inUltRange(blackHole)){
      applyDamage(blackHole,dmg*1.05,'#ffb5e2',true,'RADIANT FINALE');
      blackHole.voidflareDotTimer=8;
      blackHole.voidflareDotDps=flareDps;
      blackHole.voidflareDotTick=0;
      blackHole.voidflareDotTick=0;
    }
    notify(`AURALIS · RADIANT FINALE · ${flares} VOID BURST · 8s DOT · +50% LUMOX DAMAGE`,2);
  }else if(core.id==='nature'){
    const dmg=player.damage*(.72+lv*.16)*energyPower*(1+lv*.10);
    const bindBonus=1.65;
    burst(player.x,player.y,'#70e58a',44);
    burst(player.x,player.y,'#c8ffd1',22);
    ultFx.push({x:player.x,y:player.y,r:ultRange,life:.65,max:.65,color:'#70e58a'});
    for(const e of enemies){
      if(e.hp<=0||!inUltRange(e))continue;
      const bound=(e.rooted||0)>0||(e.vineBound||0)>0||(e.natureBind||0)>0;
      const dealt=dmg*(bound?bindBonus:1);
      applyDamage(e,dealt,'#70e58a',true,bound?'VERDANT OVERDRIVE · ROOTED':'VERDANT OVERDRIVE');
      e.natureOverdriveBind=Math.max(e.natureOverdriveBind||0,2);
      burst(e.x,e.y,'#70e58a',bound?13:8);
      skillFx.push({type:'natureHeal',x:e.x,y:e.y,life:.42,max:.42,radius:e.r+14,color:'#70e58a'});
    }
    if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&inUltRange(blackHole))applyDamage(blackHole,dmg,'#70e58a',true,'VERDANT OVERDRIVE');
    if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}
    player.natureOverdrive=12+(player.natureOverdriveBonus||0);
    player.natureUltBuffTimer=12;
    player.natureUltDamageMult=1.30;
    player.natureUltRateMult=1.25;
    player.natureUltHealMult=1.75;
    player.damage*=player.natureUltDamageMult;
    player.fireRate*=player.natureUltRateMult;
    notify(`VERDANT OVERDRIVE · GLOBAL DAMAGE ·  +30% ATK · +25% ATK Speed · +75% HEALING · 12s`);
  }else if(core.id==='vengeance'){
    const missing=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));
    const rites=Math.min(3,player.vengeanceLastRites||0);
    const shieldRequested=player.maxHp*.65*(1+missing)*(1+.20*rites);
    const shieldGain=grantCombatShield(shieldRequested);
    const regen=player.vengeanceSanguineReservoir?7.8:6.5;
    player.vengeanceShieldCap=player.vengeanceShieldHp;
    player.vengeanceShieldDuration=Math.max(player.vengeanceShieldDuration||0,14);
    player.vengeanceUltTimer=14;
    player.vengeanceShieldRegenTimer=1;
    burst(player.x,player.y,'#ff304f',34);
    burst(player.x,player.y,'#ffb3c0',18);
    notify(`SANGUINE RAMPAGE · +${Math.round(shieldGain)} SHIELD · +${regen}% MAX HP SHIELD / SECOND · 14s`);
    updateUI();
  }else if(core.id==='flash'){
    player.flashFieldTimer=10;
    player.flashFieldTick=0;
    player.flashFieldPower=energyPower;
    player.inv=Math.max(player.inv,.35);
    burst(player.x,player.y,'#fff6a8',34);
    notify(`THUNDERFIELD · PERIODIC LIGHTNING STRIKES · 10s · ${spent} ENERGY CONSUMED`);
  }else if(core.id==='elemental'){
    castExclusive('Q');
    // Every cast deals the direct elemental burst. Mini-cores are limited by mastery rank.
    const summonCap=getElementalSummonCount(lv);
    const burstDamage=(48+lv*18)*energyPower*(1+lv*.15)*(player.elementalUltMult||1);
    let hitCount=0;
    for(const target of enemies){
      if(target.hp<=0||!inUltRange(target))continue;
      applyDamage(target,burstDamage,'#ff71cd',true,'PRISMATIC CATACLYSM');
      hitCount++;
      burst(target.x,target.y,pick(ELEMENTAL_CORE_ELEMENTS).color,8);
    }
    if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&inUltRange(blackHole)){applyDamage(blackHole,burstDamage,'#ff71cd',true,'PRISMATIC CATACLYSM');hitCount++;}
    elementalSummons=activePrismSummons(elementalSummons,core.id,lv);
    const activeCount=elementalSummons.length;
    for(const summon of elementalSummons){summon.lifeTimer=12;summon.buffTimer=12;summon.attackTimer=Math.min(summon.attackTimer||0,.1);}
    const rankFiveDamageMult=lv>=5?1.5:1;
    // Shuffle the available core types for each Q, then exclude types already active.
    const activeCoreIds=new Set(elementalSummons.map(s=>s.coreId));
    const pool=cores.filter(c=>PRISM_SUMMON_IDS.includes(c.id)&&!activeCoreIds.has(c.id));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    const chosen=pool.slice(0,summonCap-activeCount);
    for(let i=0;i<chosen.length;i++){
      const summonCore=chosen[i],slot=activeCount+i,angle=slot*Math.PI*2/Math.max(1,summonCap);
      elementalSummons.push({
        coreId:summonCore.id,
        name:summonCore.name||summonCore.title||summonCore.id,
        color:summonCore.color||'#72f6ff',
        x:player.x+Math.cos(angle)*34,
        y:player.y+Math.sin(angle)*34,
        r:6,
        angle,
        attackTimer:.1,
        fireRateMult:1.65,
        buffTimer:12,
        lifeTimer:12,
        damageMult:rankFiveDamageMult,
        slot
      });
      burst(player.x+Math.cos(angle)*34,player.y+Math.sin(angle)*34,summonCore.color||'#72f6ff',12);
    }
    if(lv>=5)for(const summon of elementalSummons)summon.damageMult=Math.max(summon.damageMult||1,1.5);
    const summonMessage=chosen.length?('+'+chosen.length+' MINI-CORE'+(chosen.length===1?'':'S')):'MINI-CORES REFRESHED';
    notify('PRISMATIC CATACLYSM · '+hitCount+' TARGETS HIT · '+summonMessage+' · '+elementalSummons.length+'/'+summonCap+' ACTIVE · '+(lv>=5?'+50% MINI-CORE DAMAGE · ':'')+'+65% MINI-CORE ATK SPEED · 12s');
  }else if(core.id==='nova'){
    const duration=10+Math.min(1.2,player.aetherBlackSunDurationBonus||0);
    const radius=Math.min(Math.max(W,H)*.72,Math.max(360,Math.min(W,H)*.62))*(1+(player.aetherWellRadiusBonus||0));
    const rawCollapseDamage=player.damage*(2.8+lv*.55)*energyPower*(1+lv*.12)*(player.aetherCollapseMult||1);
    const collapseDamage=Math.min(player.damage*8,rawCollapseDamage);
    const massPower=1+.06*(player.mass||0);
    player.mass=0;
    // Detonate lingering Aether singularities and Eventide Array wells before Black Sun begins.
    // Black Sun interrupts unfinished volleys and queued Eventide effects.
    player.aetherBeamQueue=[];
    player.voidWeaponChargedAttack=false;
    player.voidWeaponChargedTarget=null;
    const lingeringWells=skillFx.filter(f=>f.type==='aetherWell'||f.type==='aetherUltWell'||(f.type==='aetherStasis'&&f.phase==='moving'));
    for(const well of lingeringWells){
      collapseWake(well);
      const wellRadius=well.radius||112,wellDamage=well.collapseDamage||player.damage*1.5;
      if(well.type!=='aetherWell'){
        burst(well.x,well.y,'#fff7cf',22);
        burst(well.x,well.y,'#050509',12);
      }
      skillFx.push({type:'aetherCollapse',x:well.x,y:well.y,life:.55,max:.55,radius:wellRadius,implosion:well.type==='aetherWell',color:'#fff0a6'});
      for(const enemy of enemies){
        if(enemy.hp<=0||dist(enemy,well)>wellRadius*1.12)continue;
        const boss=enemy.isMiniBoss||enemy.isFinalBoss||enemy.role==='boss'||enemy.role==='miniboss'||enemy.role==='warden';
        applyDamage(enemy,Math.min(player.damage*4,wellDamage)*(boss?1.5:1),'#fff7cf',true,'AETHER SINGULARITY DETONATION');
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,well)<=wellRadius+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*6,wellDamage*1.5),'#fff7cf',true,'AETHER SINGULARITY DETONATION');
    }
    skillFx=skillFx.filter(f=>!lingeringWells.includes(f)&&f.type!=='aetherRingPulse');
    skillFx.push({
      type:'aetherBlackSun',
      x:player.x,
      y:player.y,
      life:duration,
      max:duration,
      radius,
      color:'#fff0a6',
      damage:player.damage*(.17+lv*.035)*energyPower*(1+Math.min(.24,player.aetherBlackSunDamageBonus||0)),
      collapseDamage,massPower,
      tickTimer:.2,
      capturedEnemies:new Set(),
      isUltimate:true
    });
    sfx('aether_black_sun_start');
    burst(player.x,player.y,'#fff0a6',38);
    burst(player.x,player.y,'#050509',28);
    burst(player.x,player.y,'#fff7cf',16);
    notify('AETHER · BLACK SUN · 10s TRANSFORMATION · CONSUME ENEMIES TO AMPLIFY COLLAPSE',2);
  }else{
    const {headingX:ax,headingY:ay}=movement;
    const old={x:player.x,y:player.y};
    player.x=Math.max(16,Math.min(W-16,player.x+ax*(155+lv*28)));
    player.y=Math.max(16,Math.min(H-16,player.y+ay*(155+lv*28)));
    player.inv=Math.max(player.inv,.42);
    player.ultHaste=12+lv;
    const radius=Math.min(ultRange,115+lv*16+spent*.35),dmg=(42+lv*20)*energyPower*(1+lv*.18);
    burst(old.x,old.y,'#fff0a6',22);
    burst(player.x,player.y,'#fff7cf',36);
    ultFx.push({x:player.x,y:player.y,r:radius,life:.42,max:.42,color:'#fff0a6'});
    for(const e of enemies){
      if(e.hp>0&&dist(player,e)<radius){
        applyDamage(e,dmg,'#fff0a6',true,'AETHER');
        let dx=e.x-player.x,dy=e.y-player.y,l=Math.hypot(dx,dy)||1;
        e.x+=dx/l*18;
        e.y+=dy/l*18;
        burst(e.x,e.y,'#bd7aff',7)
      }
    }
    if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,dmg,'#fff0a6',true,'AETHER');
    notify(`PHASE NOVA · ${spent} ENERGY · OVERCLOCK ${player.ultHaste.toFixed(0)}s`);
  }
  if(core.id!=='elemental')castExclusive('Q');
  updateUI();
}
