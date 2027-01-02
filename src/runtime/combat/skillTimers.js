function updateCoreSkill(dt){
  if(!player||!core)return;
  tickPerkTimers(player,dt);
  // Boss curse markers share the simulation clock, so they freeze on pause.
  if(player.burn>0)player.burn=Math.max(0,player.burn-dt);
  if(player.frozen>0)player.frozen=Math.max(0,player.frozen-dt);
  if(player.slow>0)player.slow=Math.max(0,player.slow-dt);
  if(player.bound>0)player.bound=Math.max(0,player.bound-dt);
  if(core.id==='corvus')tickCorvus(dt);
  tickAscendedFields(dt);
  clampVengeanceShields();
  player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-dt);
  player.frostEmergencyTimer=Math.max(0,(player.frostEmergencyTimer||0)-dt);
  if(player.frostEmergencyTimer<=0)player.frostEmergencyShield=0;
  player.frostEmpowerTimer=Math.max(0,(player.frostEmpowerTimer||0)-dt);
  if(player.skillCooldown>0)player.skillCooldown=Math.max(0,player.skillCooldown-dt);
  if(core.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)player.elementalEmpowerTimer=Math.max(0,player.elementalEmpowerTimer-dt);
  if(player.skillActive>0){
    player.skillActive=Math.max(0,player.skillActive-dt);
    if(player.skillActive===0&&core.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){
      player.maxHp+=player.bloodlettingMaxHpPenalty;
      player.bloodlettingMaxHpPenalty=0;
      player.bloodlettingTimer=0;
      player.hp=Math.min(player.hp,player.maxHp);
      burst(player.x,player.y,'#ff304f',12);
      notify('BLOODLETTING ENDED · Max HP RESTORED');
      updateUI();
    }
    if(player.skillActive===0&&player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined){restorePhaseFlowStats();updateUI();}
    if(player.skillActive===0&&core.id==='frost'&&player.frostBaseFireRate!==undefined){player.fireRate=player.frostBaseFireRate;delete player.frostBaseFireRate;updateUI();}
    if(core.id==='ember'){
      player.skillRingTick-=dt;
      if(player.skillRingTick<=0){
        player.skillRingTick=.48;
        const radius=emberRadius(player);
        let ringHit=false;
        for(const e of enemies){
          if(e.hp>0&&dist(player,e)<radius+e.r){
            ringHit=true;
            applyDamage(e,player.damage*(.62+(player.skillLevel||0)*.20)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');
            e.burn=Math.max(e.burn||0,1.5);
            e.burnDps=Math.max(e.burnDps||0,(8+(player.skillLevel||0)*3+(player.emberSkillRelic||0)*4)*(player.burnMult||1));
            e.burnFx=0;
            e.burnTick=0;
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<radius+blackHole.r){
          ringHit=true;
          ignite(blackHole);
          applyDamage(blackHole,player.damage*(.42+(player.skillLevel||0)*.12)*(1+(player.emberSkillRelic||0)*.22),'#ff9c65',false,'FIRE RING');
        }
        if(ringHit&&player.sunfireReservoir)addEnergy(player.sunfireReservoir);
      }
    }else if(core.id==='remielle'){
      player.phaseFlowTick=(player.phaseFlowTick||0)-dt;
      if(player.phaseFlowTick<=0){
        const baseInterval=Math.max(.20,.42-(player.skillLevel||0)*.035);
        const upgradedInterval=baseInterval/(1+(player.phaseFlowCadence||0)*.12);
        player.phaseFlowTick+=upgradedInterval;
        const strikes=1+Math.min(3,player.phaseFlowExtraStrikes||0);
        for(let strike=0;strike<strikes;strike++)firePhaseFlowAttack(strikes>1?`PRISM FLIGHT ${strike+1}/${strikes}`:'PRISM FLIGHT');
      }
    }
  }
  if(core.id==='frost'&&(player.skillActive||0)>0){
    player.frostFieldTick=(player.frostFieldTick||0)-dt;
    if(player.frostFieldTick<=0){
      player.frostFieldTick=.45;
      const radius=frostRadius(player);
      for(const e of enemies){
        if(e.hp>0&&dist(player,e)<radius+e.r){
          e.frostStacks=Math.min(4,(e.frostStacks||0)+1);
          e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
          e.iced=true;
          burst(e.x,e.y,'#8cecff',3);
        }
      }
      skillFx.push({type:'frostPulse',x:player.x,y:player.y,life:.22,max:.22,radius,color:'#8cecff'});
    }
  }
  if(core.id==='flash'&&(player.skillActive||0)>0){
    player.flashLinkTimer=Math.max(0,(player.flashLinkTimer||0)-dt);
    for(const e of enemies){if(e.flashLinkedUntil>0)e.flashLinkedUntil=Math.max(0,e.flashLinkedUntil-dt)}
    if(player.flashLinkTimer<=0)player.flashLinkTargets=[];
  }
  if((player.flashFieldTimer||0)>0){
    player.flashFieldTimer=Math.max(0,player.flashFieldTimer-dt);
    player.flashFieldTick=(player.flashFieldTick||0)-dt;
    if(player.flashFieldTick<=0){
      player.flashFieldTick=.62/(player.flashQSpeed||1);
      const target=pick(enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)))||(!blackHole?.inactive&&blackHole?.hp>0?blackHole:null);
      if(target){
        const strikeDmg=player.damage*(.72+ultLevel*.12)*(player.flashFieldPower||1)*(player.flashQPower||1);
        addLightningArc({x:target.x,y:0},target,'thunder');
        applyDamage(target,strikeDmg,FLASH_BLUE,true,'THUNDERFIELD');
        burst(target.x,target.y,FLASH_BLUE,9);
        const hit=[target];
        let from=target;
        for(let jump=0;jump<2;jump++){
          const next=getPriorityTarget(from,155,hit);
          if(!next)break;
          addLightningArc(from,next,'thunderChain');
          applyDamage(next,strikeDmg*.48,FLASH_BLUE,false,'THUNDERFIELD CHAIN');
          burst(next.x,next.y,FLASH_BLUE,5);
          hit.push(next);
          from=next;
        }
      }
    }
  }
  if((player.frostStormTimer||0)>0){
    const frostUltRange=Math.max(W,H)*.8;
    tickSnowstorm(dt);
    player.frostIcicleAngle=(player.frostIcicleAngle||0)+dt*3.8;
    for(let i=0;i<6;i++){
      const angle=player.frostIcicleAngle+i*Math.PI/3;
      const ix=player.x+Math.cos(angle)*82,iy=player.y+Math.sin(angle)*62;
      for(const e of enemies){
        if(e.hp>0&&dist({x:ix,y:iy},e)<=(e.r||8)+15){
          e.frostQMarked=true;
          e.frozen=Math.max(e.frozen||0,8);
          e.slow=Math.max(e.slow||0,8);
          e.iced=true;
        }
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist({x:ix,y:iy},blackHole)<=(blackHole.r||20)+15){
        blackHole.frostQMarked=true;
        blackHole.frozen=Math.max(blackHole.frozen||0,8);
      }
    }
    if(player.frostStormTimer<=0){
      if(player.ascension>=5)liveTargets(player,Infinity,t=>{
        if(player.ascension>=20)t.frozen=Math.max(t.frozen||0,2.5);
        if(t.fracture>0)fractureHit(t,0,true);
      });
      const finisher=player.damage*(2.2+(player.ultLevel||0)*.35)*(player.frostStormPower||1);
      let hitCount=0;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const frozen=(e.frozen||0)>0||!!e.frostQMarked;
        applyDamage(e,finisher*(frozen?1.5:1),'#dffbff',false,'GLACIAL CATASTROPHE');
        e.frostQMarked=false;
        e.frostStacks=0;
        e.frozen=Math.max(e.frozen||0,2.5+(player.ultLevel||0)*.25);
        e.slow=Math.max(e.slow||0,e.frozen);
        e.iced=true;
        skillFx.push({type:'glacialDetonation',x:e.x,y:e.y,life:.7,max:.7,radius:90});
        burst(e.x,e.y,'#e8fdff',24);
        hitCount++;
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0){
        const frozen=(blackHole.frozen||0)>0||!!blackHole.frostQMarked;
        applyDamage(blackHole,finisher*(frozen?1.5:1),'#e8fdff',false,'GLACIAL CATASTROPHE');
        blackHole.frostQMarked=false;
        burst(blackHole.x,blackHole.y,'#e8fdff',32);
      }
      skillFx.push({type:'frostShatter',x:player.x,y:player.y,life:.9,max:.9,radius:Math.min(380,frostUltRange)});
      burst(player.x,player.y,'#e8fdff',64);
      notify(`GLACIAL CATASTROPHE · GLOBAL BURST · ${hitCount} ENEMIES HIT`);
    }
  }
  if(player.skillShield>0){
    player.skillShield=Math.max(0,player.skillShield-dt);
    if(player.skillShield===0){player.skillShieldHp=0;player.skillShieldMax=0;}
    if(core.id==='frost'||core.id==='remielle')updateUI();
  }
  updateSkillFields(dt);
  updateSkillMissiles(dt);
  if(core.id==='frost'||core.id==='remielle')updateUI();
}
