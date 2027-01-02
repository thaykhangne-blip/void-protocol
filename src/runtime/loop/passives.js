function updatePassiveAttacks(dt){
  if(core?.id==='remielle'){
    featherTraps=featherTraps.filter(feather=>feather&&typeof feather==='object');
    for(const feather of featherTraps){
      if(feather.hit||feather.life<=0)continue;
      if(feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38)){
        feather.launchElapsed=(feather.launchElapsed||0)+dt;
        const launchT=Math.min(1,feather.launchElapsed/(feather.launchDuration||.38)),launchEase=1-Math.pow(1-launchT,3);
        feather.x=feather.originX+(feather.destinationX-feather.originX)*launchEase;
        feather.y=feather.originY+(feather.destinationY-feather.originY)*launchEase;
        if(launchT>=1){
          feather.x=feather.destinationX;
          feather.y=feather.destinationY;
          burst(feather.x,feather.y,'#ffd8f0',5);
          sfx('finale_land');
        }
      }else feather.age=(feather.age||0)+dt;
      if(feather.crystalZone&&!feather.homing&&feather.launchElapsed>=(feather.launchDuration||.38)){
        feather.zoneAge=(feather.zoneAge||0)+dt;
        feather.zoneTick=(feather.zoneTick??.5)-dt;
        feather.waveTimer=(feather.waveTimer??.72)-dt;
        feather.waveRings=feather.waveRings||[];
        if(feather.waveTimer<=0){feather.waveTimer+=.72;feather.waveRings.push({radius:10,life:.48,maxLife:.48,hitIds:[]});}
        for(const wave of feather.waveRings){
          wave.radius+=220*dt;
          wave.life-=dt;
          for(const e of enemies){
            if(e.hp>0&&!wave.hitIds.includes(e.id)&&Math.abs(dist(feather,e)-wave.radius)<=Math.max(9,e.r*.45)){
              wave.hitIds.push(e.id);
              applyDamage(e,feather.damage*.12,core.color,false,'LIGHT CRYSTAL WAVE');
              e.lightCrystalWaveDotTimer=Math.max(e.lightCrystalWaveDotTimer||0,1.5);
              e.lightCrystalWaveDotDps=Math.max(e.lightCrystalWaveDotDps||0,feather.damage*.12);
              e.lightCrystalWaveDotTick=.5;
              burst(e.x,e.y,'#ffd8f0',3);
            }
          }
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&!wave.hitCore&&Math.abs(dist(feather,blackHole)-wave.radius)<=Math.max(9,blackHole.r*.45)){wave.hitCore=true;applyDamage(blackHole,feather.damage*.12,core.color,false,'LIGHT CRYSTAL WAVE');}
        }
        feather.waveRings=feather.waveRings.filter(w=>w.life>0);
        if(feather.zoneTick<=0){
          feather.zoneTick+=.5;
          for(const e of enemies){
            if(e.hp>0&&dist(feather,e)<=feather.zoneRadius+e.r){applyDamage(e,feather.damage*.22,core.color,false,'LIGHT CRYSTAL');burst(e.x,e.y,'#ffd8f0',2);}
          }
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(feather,blackHole)<=feather.zoneRadius+blackHole.r)applyDamage(blackHole,feather.damage*.22,core.color,false,'LIGHT CRYSTAL');
        }
        if(feather.zoneAge>=3){
          feather.homing=true;
          feather.crystalZone=false;
          feather.targetedOnCast=false;
        }
      }else if(!feather.homing&&feather.age>=3)feather.homing=true;

      if(feather.homing&&!feather.hit){
        const target=advanceCrystalFlight(feather,dt,enemies,blackHole,getPriorityTarget);
        if(target){
          applyDamage(target,feather.damage,core.color,false,'HOMING FEATHER');
          applyLumineBuildup(target,1);
          burst(target.x,target.y,'#ffd8f0',7);
          sfx('crystal_strike',(target.x-player.x)/CORE_TARGET_RANGE);
          feather.hit=true;
          feather.life=0;
        }
      }else if(!feather.homing&&!feather.crystalZone&&feather.age<3)feather.life=8-feather.age;
    }
    featherTraps=featherTraps.filter(f=>!f.hit&&f.life>0);
  }else featherTraps=[];
  if((player.autoMissiles||0)>0){
    player.autoMissileTimer=(player.autoMissileTimer??4)-dt;
    if(player.autoMissileTimer<=0){
      const rank=player.autoMissiles;
      player.autoMissileTimer=(rank===1?5:rank===2?3.8:2.8)*cooldownFactor();
      const target=getPriorityTarget(player,Infinity);
      if(target){
        skillMissiles.push({x:player.x,y:player.y,vx:0,vy:0,speed:300+rank*25,damage:player.damage*(.7+rank*.12),life:4.5,targetId:target.id??'core',targetCore:target===blackHole,color:'#d2a0ff',r:4,autoSalvo:true});
        burst(player.x,player.y,'#d2a0ff',5);
      }
    }
  }
  if(player.pulseAura){
    player.pulseTimer=(player.pulseTimer||0)-dt;
    if(player.pulseTimer<=0){
      player.pulseTimer=2.25;
      const radius=player.pulseAura;
      burst(player.x,player.y,core?.color||'#c29aff',14);
      ultFx.push({x:player.x,y:player.y,r:radius,life:.28,max:.28,color:core?.color||'#c29aff'});
      for(const e of enemies){
        if(e.hp>0&&dist(player,e)<radius)applyDamage(e,player.damage*.38,core?.color||'#c29aff',false,'PULSE');
      }
      if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,player.damage*.25,core?.color||'#c29aff',false,'PULSE');
    }
  }
  if(player.lightField>0){
    player.lightFieldTimer=(player.lightFieldTimer||0)-dt;
    if(player.lightFieldTimer<=0){
      player.lightFieldTimer=.30;
      const rank=player.lightField,radius=82+rank*20,dot=player.damage*(.24+rank*.09);
      for(const e of enemies){if(e.hp>0&&dist(player,e)<=radius+e.r)applyDamage(e,dot,'#fff0a8',false,'LIGHT FIELD');}
      if(Math.random()<.65)burst(player.x+rand(-radius*.65,radius*.65),player.y+rand(-radius*.65,radius*.65),'#fff0a8',1);
    }
  }
  if(core?.id==='vengeance'){
    if((player.bloodlettingTimer||0)>0){
      player.bloodlettingTimer=Math.max(0,player.bloodlettingTimer-dt);
      if(player.bloodlettingTimer===0){player.skillActive=0;notify('CRIMSON SURGE ENDED');updateUI();}
    }
    tickCrimsonShields(dt);
  }
  if(player.inv>0)player.inv-=dt;
  if(player.contactInv>0)player.contactInv=Math.max(0,player.contactInv-dt);
  if(dash>0){
    dash-=dt;
    const trail=dashTrails[dashTrails.length-1];
    if(trail?.active){trail.x=player.x;trail.y=player.y;trail.life=.22;if(dash<=0)trail.active=false;}
  }
  for(const trail of dashTrails)if(!trail.active)trail.life-=dt;
  compactEffectsByLife(dashTrails);
  if(dashCooldown>0)dashCooldown=Math.max(0,dashCooldown-dt);
  if(player&&dashCooldown<=0&&(player.dashCharges||0)<dashChargeCapacity()){
    player.dashCharges=(player.dashCharges||0)+1;
    if(player.dashCharges<dashChargeCapacity())dashCooldown=dashCooldownDuration();
  }
  if(shootCd>0)shootCd-=dt;
  if(shootCd<=0&&trainingAction("attack"))shoot();
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0){$('toast').classList.remove('show');toastPriority=0}}
  if(player.ultHaste>0)player.ultHaste=Math.max(0,player.ultHaste-dt);
  for(const fx of ultFx)fx.life-=dt;
  compactEffectsByLife(ultFx);
}
