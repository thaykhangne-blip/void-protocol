function updateSingularity(dt,bh){
  bh.age=(bh.age||0)+dt;
  const attackScale=aetherRendAttackMultiplier(bh)*(bh.sirenPower??1);
  if(bh.vineBound>0)bh.vineBound=Math.max(0,bh.vineBound-dt);
  if(bh.slow>0)bh.slow=Math.max(0,bh.slow-dt);
  tickVoidBurst(bh,dt);
  if(!bh.inactive&&bh.hp>0){
    if(bh.bleedDuration>0)tickBladeBleed(bh,dt);
    if(bh.burn>0)tickEnemyBurn(bh,dt);
  }
  if(bh.frozen>0)bh.frozen=Math.max(0,bh.frozen-dt);
  if(bh.lumineTimer>0){bh.lumineTimer=Math.max(0,bh.lumineTimer-dt);if(bh.lumineTimer===0)bh.lumineStacks=0;}
  if(bh.hollowSun){
    const jet=bh.jet,windingUp=jet&&jet.age<jet.warning,shotsBefore=enemyShots.length;
    advanceHollowSun(bh,player,dt,enemyShots,attackScale,d=>damagePlayer(d,true,'singularity'),message=>{
      sfx(bh.jet!==jet?'boss_aim':'boss_phase');
      notify(message);
    });
    for(let i=shotsBefore;i<enemyShots.length;i++)enemyShots[i].sourceId='singularity';
    if(enemyShots.length>shotsBefore||(windingUp&&jet.age>=jet.warning))sfx('boss_volley');
    bh.minionTimer-=dt;
    if(bh.hp>0&&bh.minionTimer<=0&&!bh.jet&&enemies.length<3){
      spawnBossMinion('boss');
      bh.minionTimer=6;
    }
  }else{
    if((roomType==='miniboss'||bh.isFinalBoss)&&!bh.inactive){
      bh.minionTimer=(bh.minionTimer??3)-dt;
      if(bh.minionTimer<=0&&enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length<Math.min(26,8+currentWorld*2+Math.floor(level/3))){
        if(bh.isFinalBoss&&bh.bossPhase===2){
          const batch=Math.min(Math.floor(rand(5,8)),Math.max(0,26-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));
          for(let i=0;i<batch;i++)spawnBossMinion('boss');
          bh.minionTimer=6.5;
        }else{
          bh.minionTimer=bh.isFinalBoss?2.8:Math.max(3.4,5.2-room*.035);
          spawnBossMinion(bh.isFinalBoss?'boss':'mini');
        }
      }
      if(bh.isFinalBoss){
        if((bh.bossPhase||1)===1&&bh.hp<=bh.maxHp*.52){
          bh.bossPhase=2;
          if(!bh.shieldTriggered){
            bh.shieldTriggered=true;
            bh.shieldMax=Math.round(bh.maxHp*.38);
            bh.shieldHp=bh.shieldMax;
            bh.shieldPulse=0;
            burst(bh.x,bh.y,'#ff79c6',42);
            skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.9,max:.9,radius:88,color:'#ff79c6'});
            notify('FINAL BOSS · PHASE II · AEGIS SHIELD ACTIVE');
          }
          bh.breakVulnerable=0;
          bh.breakRecover=0;
          bh.breakStun=0;
          bh.breakHp=bh.breakMaxHp;
          bh.debuffTimer=2;
          burst(bh.x,bh.y,'#ff79c6',38);
          sfx('boss_phase');
          notify('FINAL BOSS · PHASE II · BREAK THE CORE');
        }
        if(bh.bossPhase===2){
          if((bh.breakStun||0)>0){
            bh.breakStun=Math.max(0,bh.breakStun-dt);
            bh.stunned=bh.breakStun;
            if(bh.breakStun===0){bh.breakHp=bh.breakMaxHp;bh.stunned=0;sfx('aegis_up');notify('BOSS GUARD RESTORED · BREAK BAR RECHARGED');}
          }else{bh.breakHp=Math.max(0,bh.breakHp??bh.breakMaxHp);}
        }
        bh.debuffTimer=(bh.debuffTimer??5)-dt;
        if(bh.debuffTimer<=0){bh.debuffTimer=bh.isFinalBoss?6:7;if(bh.isFinalBoss)applyWorldBossDebuff(bh);}
      }
    }
    if(roomType==='singularity'&&!bh.inactive&&bh.hp>0){
      if(!bh.halfHpMinionsSpawned&&bh.hp<=bh.maxHp*.5){
        bh.halfHpMinionsSpawned=true;
        const batch=Math.min(4,Math.max(0,16-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));
        for(let i=0;i<batch;i++)spawnBossMinion('mini');
        burst(bh.x,bh.y,'#ffffff',24);
        skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.75,max:.75,radius:82,color:'#ffffff'});
        sfx('portal');
        notify('SINGULARITY BREACH · CORE WARDENS DEPLOYED');
      }
      if((bh.singularityShieldActive||0)>0){
        bh.singularityShieldActive=Math.max(0,bh.singularityShieldActive-dt);
        if(bh.singularityShieldActive===0){
          if(bh.shieldHp>0)sfx('aegis_down');
          bh.shieldHp=0;bh.shieldMax=0;notify('SINGULARITY AEGIS · SHIELD COLLAPSED');
        }
      }else{
        bh.singularityShieldTimer=(bh.singularityShieldTimer??rand(8,12))-dt;
        if(bh.singularityShieldTimer<=0){
          bh.shieldMax=Math.round(bh.maxHp*.24);
          bh.shieldHp=bh.shieldMax;
          bh.singularityShieldActive=4.5;
          bh.singularityShieldTimer=rand(13,17);
          bh.shieldPulse=0;
          burst(bh.x,bh.y,'#ffffff',28);
          skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.8,max:.8,radius:90,color:'#ffffff'});
          sfx('aegis_up');
          notify('SINGULARITY AEGIS · SHIELD ACTIVE');
        }
      }
    }
    if(bh.shieldHp>0&&bh.hp>0){bh.shieldPulse=(bh.shieldPulse||0)+dt*5;}
    if(bh.shieldTriggered&&(bh.shieldHp||0)<=0&&bh.hp>0&&(bh.isFinalBoss||roomType==='miniboss')){
      bh.shieldCooldown=(bh.shieldCooldown??rand(10,14))-dt;
      if(bh.shieldCooldown<=0&&(bh.shieldRecasts||0)<2){
        bh.shieldRecasts=(bh.shieldRecasts||0)+1;
        bh.shieldMax=Math.round(bh.maxHp*(bh.isFinalBoss?(bh.shieldRecasts===1?.22:.16):(bh.shieldRecasts===1?.28:.20)));
        bh.shieldHp=bh.shieldMax;
        bh.shieldPulse=0;
        bh.shieldCooldown=rand(12,17);
        burst(bh.x,bh.y,bh.isFinalBoss?'#ff79c6':'#a8f6ff',30);
        skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.85,max:.85,radius:bh.isFinalBoss?102:78,color:bh.isFinalBoss?'#ff79c6':'#a8f6ff'});
        sfx('aegis_up');
        notify(bh.isFinalBoss?'FINAL BOSS AEGIS · SHIELD REACTIVATED':'SINGULARITY AEGIS · SHIELD REACTIVATED');
      }
    }
    if(bh.isFinalBoss&&!bh.salvo){const ba=Math.atan2(player.y-bh.y,player.x-bh.x);bh.x+=Math.cos(ba)*18*dt;bh.y+=Math.sin(ba)*18*dt;}
    const killGrowth=1+Math.min(1.35,(bh.kills||0)*.09);
    const growthTime=Math.min(150,bh.age*killGrowth);
    bh.r=Math.min(bh.baseR+(bh.elite?24:19),bh.baseR+growthTime*(bh.elite?.16:.13));
    bh.dangerRadius=Math.min(bh.elite?252:232,(bh.elite?190:172)+growthTime*(bh.elite?.40:.36));
    let dx=bh.x-player.x,dy=bh.y-player.y,d=Math.hypot(dx,dy)||1;
    const gravityRange=255+Math.min(45,growthTime*.3);
    if(d<gravityRange){let force=(1-d/gravityRange)*(bh.elite?145:120);player.x+=dx/d*force*dt;player.y+=dy/d*force*dt;}
    if(d<bh.dangerRadius){
      bh.gravityTick-=dt;
      if(bh.gravityTick<=0){
        bh.gravityTick=bh.isFinalBoss?.8:bh.elite?1.05:1.4;
        damagePlayer((bh.isFinalBoss?21:bh.elite?16:10)*attackScale);
        burst(player.x,player.y,bh.elite?'#ff72bd':'#bb85ff',8);
        notify(bh.elite?'ELITE GRAVITY SURGE':'GRAVITY PULSE');
      }
    }
    if(d<bh.r+player.r+4&&(player.contactInv||0)<=0){
      player.contactInv=1.5;
      damagePlayer((bh.isFinalBoss?36:22+room*1.2+(level-1)*1.5)*attackScale);
    }
    if((roomType==='miniboss')&&bh.hp>0&&!bh.shieldTriggered&&bh.hp<=bh.maxHp*.30){
      bh.shieldTriggered=true;
      bh.shieldMax=Math.round(bh.maxHp*.50);
      bh.shieldHp=bh.shieldMax;
      burst(bh.x,bh.y,'#a8f6ff',30);
      sfx('aegis_up');
      notify('MINIBOSS AEGIS · 50% HP SHIELD');
    }
    bh.spin+=dt;
    if(bh.isFinalBoss){
      stepSectorVolley(bh,dt);
      return;
    }
    bh.fire-=dt;
    if(bh.fire<=0&&roomTime>1.5){
      bh.fire=bh.elite?1.05:1.65;
      sfx('hostile_fire',(bh.x-player.x)/CORE_TARGET_RANGE);
      let a=Math.atan2(player.y-bh.y,player.x-bh.x);
      for(let j=0;j<(bh.elite?5:3);j++){
        let aa=a+(j-((bh.elite?5:3)-1)/2)*.22;
        enemyShots.push({
          sourceId:'singularity',
          x:bh.x+Math.cos(aa)*bh.r,
          y:bh.y+Math.sin(aa)*bh.r,
          vx:Math.cos(aa)*(bh.elite?190:150),
          vy:Math.sin(aa)*(bh.elite?190:150),
          r:4,
          life:3,
          damage:(12*(1+room*.02+(level-1)*.025))*attackScale,
          attack:'well',launchLife:3,color:bh.elite?'#ff72bd':'#bb85ff'
        })
      }
    }
  }
}

// Shared by flight and the isolated Field Guide simulation.
function lockSectorFan(aim,enraged,stagger){
  const count=(enraged?11:9)+(stagger?1:0);
  const angles=Array.from({length:count},(_,i)=>aim+(i-(count-1)/2)*.19);
  return {angles,warning:.66,left:.66};
}

function fireSectorFan(bh,shots,damage){
  const speed=bh.bossPhase===2?248:223;
  for(const angle of bh.salvo.angles){
    const x=Math.cos(angle),y=Math.sin(angle);
    shots.push({sourceId:'singularity',x:bh.x+x*bh.r,y:bh.y+y*bh.r,vx:x*speed,vy:y*speed,
      r:5,life:3,color:bh.color||'#ff79c6',attack:'well',launchLife:3,damage});
  }
}

function stepSectorVolley(bh,dt){
  if(bh.hp<=0||bh.breakStun>0)return;
  const enraged=bh.bossPhase===2;
  if(!bh.salvo){
    bh.fire-=dt;
    if(bh.fire>0||roomTime<=1.5)return;
    // A staggered second fan punishes standing in the previous gap.
    const aim=Math.atan2(player.y-bh.y,player.x-bh.x);
    bh.salvo=lockSectorFan(aim,enraged,bh.stagger);
    bh.color=bh.attackTint||'#ff79c6';
    sfx('boss_aim',(bh.x-player.x)/CORE_TARGET_RANGE);
    return;
  }
  if((bh.salvo.left-=dt)>0)return;
  const attackScale=aetherRendAttackMultiplier(bh)*(bh.sirenPower??1);
  fireSectorFan(bh,enemyShots,12*(1+room*.02+(level-1)*.025)*attackScale);
  bh.salvo=null;
  bh.stagger=!bh.stagger;
  bh.fire=enraged?.12:.26;
  sfx('boss_volley',(bh.x-player.x)/CORE_TARGET_RANGE);
}
