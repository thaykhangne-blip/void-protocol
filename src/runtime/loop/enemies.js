// A failed defense or completed wave stops the simulation for this frame.
function updateEnemyFleet(dt){
  const volley=survival?survivalVolley(survival.wave):null;
  const fireStep=dt*(volley?.tempo??1);
  const shotSpeed=volley?.speed??1;
  // Wardens only need the grid on a shield pulse.
  const wardenAuraCellSize=112;
  const wardenAuraGrid=enemies.some(e=>e.role==='warden'&&e.hp>0&&e.shieldPulse<=dt)?new Map():null;
  if(wardenAuraGrid)for(const enemy of enemies){
    if(enemy.hp<=0)continue;
    const gx=Math.floor(enemy.x/wardenAuraCellSize),gy=Math.floor(enemy.y/wardenAuraCellSize),key=gx+','+gy;
    let bucket=wardenAuraGrid.get(key);
    if(!bucket){bucket=[];wardenAuraGrid.set(key,bucket);}
    bucket.push(enemy);
  }
  for(let e of enemies){
    if(e.wardTime>0)e.wardTime=Math.max(0,e.wardTime-dt);
    if(e.impact)stepImpact(e,dt);
    if(e.contactSwing>0)e.contactSwing=Math.max(0,e.contactSwing-dt);
    if(e.rooted>0)e.rooted=Math.max(0,e.rooted-dt);
    if(e.hp<=0)continue;
    if(e.isMiniBoss&&!survival){
      e.minionTimer=(e.minionTimer??2.2)-dt;
      if(e.minionTimer<=0){
        e.minionTimer=4.2;
        if(enemies.filter(m=>m.hp>0&&m.guardianMinion).length<8){
          spawnBossMinion('mini');
          burst(e.x,e.y,e.color||'#a8f6ff',12);
          skillFx.push({type:'bossSummonPulse',x:e.x,y:e.y,life:.55,max:.55,radius:42,color:e.color||'#a8f6ff'});
          sfx('portal');
          notify('MINIBOSS · CORE WARDENS SUMMONED');
        }
      }
      if(!e.shieldTriggered&&e.hp<=e.maxHp*.55){
        e.shieldTriggered=true;
        e.shieldMax=Math.round(e.maxHp*.40);
        e.shieldHp=e.shieldMax;
        e.shieldPulse=0;
        burst(e.x,e.y,'#a8f6ff',32);
        skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.8,max:.8,radius:62,color:e.color||'#a8f6ff'});
        sfx('aegis_up');
        notify('MINIBOSS AEGIS · 40% SHIELD ACTIVE');
      }
      if(e.shieldTriggered&&(e.shieldHp||0)<=0&&e.hp>0){
        e.shieldCooldown=(e.shieldCooldown??rand(8,12))-dt;
        if(e.shieldCooldown<=0&&e.shieldRecasts<2){
          e.shieldRecasts=(e.shieldRecasts||0)+1;
          e.shieldMax=Math.round(e.maxHp*(e.shieldRecasts===1?.24:.18));
          e.shieldHp=e.shieldMax;
          e.shieldPulse=0;
          e.shieldCooldown=rand(9,13);
          burst(e.x,e.y,e.color||'#a8f6ff',24);
          skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.75,max:.75,radius:68,color:e.color||'#a8f6ff'});
          sfx('aegis_up');
          notify(`MINIBOSS AEGIS · ${Math.round(e.shieldMax/e.maxHp*100)}% SHIELD REACTIVATED`);
        }
      }
      if((e.shieldHp||0)>0)e.shieldPulse=(e.shieldPulse||0)+dt*5;
    }
    if(e.novaVuln>0)e.novaVuln=Math.max(0,e.novaVuln-dt);
    if(e.lumineTimer>0){e.lumineTimer=Math.max(0,e.lumineTimer-dt);if(e.lumineTimer===0)e.lumineStacks=0;}
    tickVoidBurst(e,dt);
    if((e.lightCrystalWaveDotTimer||0)>0){
      e.lightCrystalWaveDotTimer=Math.max(0,e.lightCrystalWaveDotTimer-dt);
      e.lightCrystalWaveDotTick=(e.lightCrystalWaveDotTick??.5)-dt;
      if(e.lightCrystalWaveDotTick<=0){
        e.lightCrystalWaveDotTick+=.5;
        applyDamage(e,(e.lightCrystalWaveDotDps||0)*.5,'#ffb9e9',false,'CRYSTAL WAVE DOT');
      }
    }
    if(e.elementalEffects)updateElementalEffects(e,dt);
    if(e.bleedDuration>0)tickBladeBleed(e,dt);
    if(e.burn>0)tickEnemyBurn(e,dt);
    if(e.vineBound>0)e.vineBound=Math.max(0,e.vineBound-dt);
    if(e.slow>0)e.slow=Math.max(0,e.slow-dt);
    if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);
    if(e.stunned>0)e.stunned=Math.max(0,e.stunned-dt);
    const liveNatureDrones=core?.id==='nature'?natureDrones.filter(d=>d.hp>0):[];
    if(e.natureTargetDroneId===undefined&&liveNatureDrones.length&&Math.random()<.48)e.natureTargetDroneId=liveNatureDrones[Math.floor(Math.random()*liveNatureDrones.length)].id;
    let enemyTarget=['defense','escort'].includes(roomType)&&defenseShip?defenseShip:player;
    if(core?.id==='nature'&&liveNatureDrones.length&&e.natureTargetDroneId!==undefined){
      const chosen=liveNatureDrones.find(d=>d.id===e.natureTargetDroneId);
      if(chosen)enemyTarget=chosen;else{e.natureTargetDroneId=undefined;}
    }
    const targetX=enemyTarget.x,targetY=enemyTarget.y;
    let ex=targetX-e.x,ey=targetY-e.y,el=Math.hypot(ex,ey)||1;
    if(hardModeActive()&&!e.isMiniBoss&&!e.isFinalBoss&&e.role!=='warden'){
      if((e.hardShieldActive||0)>0){
        e.hardShieldActive=Math.max(0,e.hardShieldActive-dt);
        if(e.hardShieldActive===0){e.shieldHp=0;e.shieldMax=0;e.hardShieldTimer=e.hardShieldCycle||rand(11,15);}
      }else{
        e.hardShieldTimer=(e.hardShieldTimer??rand(5,9))-dt;
        if(e.hardShieldTimer<=0){
          e.hardShieldMax=Math.round(e.maxHp*.22);
          e.shieldMax=Math.max(e.shieldMax||0,e.hardShieldMax);
          e.shieldHp=Math.max(e.shieldHp||0,e.hardShieldMax);
          e.hardShieldActive=2.8;
          e.hardShieldCycle=rand(11,15);
          e.shieldPulse=0;
          burst(e.x,e.y,'#ffe38a',9);
          skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.55,max:.55,radius:34,color:'#ffe38a'});
        }
      }
    }
    // A disabled Leech loses its grip even when its movement clock is stopped.
    if(e.attached&&(e.frozen>0||e.stunned>0)){e.attached=false;e.sated=2.2;}
    const moveFactor=enemyMoveFactor(e,dt);
    if(e.frozen<=0&&(e.stunned||0)<=0){
      // Replace the entire hostile turn, including specialist, convoy and
      // contact behavior. Status timers still count down while turned.
      if(e.delusion>0){
        if(e.hp>0)advanceDeludedShip(e,dt,moveFactor,fireStep);
        continue;
      }
      const firstShot=enemyShots.length;
      if(e.isMiniBoss){
        // Hold position while aiming so the marked lines stay reliable.
        if(!e.salvo){
          e.x+=ex/el*e.speed*moveFactor*dt;
          e.y+=ey/el*e.speed*moveFactor*dt;
        }
        const aiming=!!e.salvo,shotsBefore=enemyShots.length;
        if(e.titan)advanceTitan(e,dt,targetX,targetY,volley,enemyShots,survival?e.damage:14+room*.45);
        else{
          if(!survival&&!aiming)e.pattern=e.crossfire?'fork':'fan';
          const wave=volley||{tempo:1,speed:1.1,shots:5};
          advanceBoss(e,dt,wave,Math.atan2(ey,ex),enemyShots,survival?e.damage:14+room*.45);
          if(!survival&&enemyShots.length>shotsBefore)e.crossfire=!e.crossfire;
        }
        if(!aiming&&e.salvo)sfx('boss_aim',(e.x-player.x)/CORE_TARGET_RANGE);
        if(enemyShots.length>shotsBefore)sfx('boss_volley',(e.x-player.x)/CORE_TARGET_RANGE);
      }
      else if(['leech','mimic','stalker','parasite','collector'].includes(e.role)){
        moveSpecialist(e,dt,e.speed*moveFactor,player,dash,xpDrops,patrolReaction);
        if(e.inactive||e.attached||e.husk||e.sated>0)continue;
      }
      else if(e.role==='artillery'){
        if(el>235){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<175){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}
        if(e.telegraph>0){
          e.telegraph-=dt;
          if(e.telegraph<=0){
            sfx('hostile_fire',(e.x-player.x)/CORE_TARGET_RANGE);
            const aa=e.aimAngle??Math.atan2(targetY-e.y,targetX-e.x);
            enemyShots.push({x:e.x,y:e.y,vx:Math.cos(aa)*145*shotSpeed,vy:Math.sin(aa)*145*shotSpeed,r:5,life:4,color:e.color,attack:'artillery',launchLife:4,damage:e.damage*1.15});
            e.cd=2.42;
          }
        }else{
          e.cd-=fireStep;
          if(e.cd<=0){
            e.aimAngle=Math.atan2(targetY-e.y,targetX-e.x);
            e.aimX=targetX;e.aimY=targetY;e.telegraph=.9;e.cd=3.7;
            sfx('aim_warning',(e.x-player.x)/CORE_TARGET_RANGE);
          }
        }
      }
      else if(e.role==='rammer'){
        if(e.chargeWindup>0){e.chargeWindup-=dt;if(e.chargeWindup<=0)e.chargeTime=.48;}else if(e.chargeTime>0){
          e.chargeTime-=dt;
          e.x+=e.chargeVx*dt;
          e.y+=e.chargeVy*dt;
          if(e.chargeTime<=0){e.chargeVx=0;e.chargeVy=0;e.cd=1.8;}
        }else{
          e.x+=ex/el*e.speed*moveFactor*dt;
          e.y+=ey/el*e.speed*moveFactor*dt;
          e.cd-=fireStep;
          if(e.cd<=0){
            e.chargeWindup=.58;
            sfx('rush_warning',(e.x-player.x)/CORE_TARGET_RANGE);
            e.chargeX=targetX;
            e.chargeY=targetY;
            const ca=Math.atan2(e.chargeY-e.y,e.chargeX-e.x);
            const chargeSpeed=e.speed*3.6;
            e.chargeVx=Math.cos(ca)*chargeSpeed;
            e.chargeVy=Math.sin(ca)*chargeSpeed;
            e.cd=2.8;
          }
        }
      }
      else if(e.role==='shooter'){
        if(el>175){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<125){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}
        e.cd-=fireStep;
        if(e.cd<=0){
          e.cd=1.94;
          sfx('hostile_fire',(e.x-player.x)/CORE_TARGET_RANGE);
          enemyShots.push({x:e.x,y:e.y,vx:ex/el*115*shotSpeed,vy:ey/el*115*shotSpeed,r:3,life:3,color:e.color||'#ff9d83',attack:'shooter',launchLife:3,damage:e.damage});
        }
      }
      else if(e.role==='warden'){
        e.x+=ex/el*e.speed*moveFactor*dt;
        e.y+=ey/el*e.speed*moveFactor*dt;
        e.shieldPulse-=dt;
        if(wardenAuraGrid&&e.shieldPulse<=0){
          e.shieldPulse=2.8;
          const cellX=Math.floor(e.x/wardenAuraCellSize),cellY=Math.floor(e.y/wardenAuraCellSize),auraRadiusSq=112*112;
          for(let gx=cellX-2;gx<=cellX+2;gx++){
            for(let gy=cellY-2;gy<=cellY+2;gy++){
              const bucket=wardenAuraGrid.get(gx+','+gy);
              if(!bucket)continue;
              for(const ally of bucket){
                if(ally===e||ally.hp<=0||ally.isMiniBoss||ally.inactive)continue;
                const dx=ally.x-e.x,dy=ally.y-e.y;
                if(Math.abs(dx)>=112||Math.abs(dy)>=112||dx*dx+dy*dy>=auraRadiusSq)continue;
                ally.wardTime=3;
                ally.shieldMax=Math.max(ally.shieldMax||0,ally.maxHp*.18);
                ally.shieldHp=Math.min(ally.shieldMax,Math.max(ally.shieldHp||0,ally.maxHp*.18));
              }
            }
          }
          burst(e.x,e.y,'#b8a0ff',7);
        }
      }
      else{
        const flank=e.role==='hunter'?Math.sin(roomTime*3+(e.x+camera.x+e.y+camera.y)*.02)*24:0;
        e.x+=((ex/el)*e.speed*moveFactor-(ey/el)*flank*.45)*dt;
        e.y+=((ey/el)*e.speed*moveFactor+(ex/el)*flank*.45)*dt;
      }
      // Store IDs, not enemy objects, so volleys still counter correctly after resume.
      for(let i=firstShot;i<enemyShots.length;i++){
        const shot=enemyShots[i];
        shot.sourceId=e.id;
        if(e.sirenPower!=null){
          shot.sirenPower=e.sirenPower;
          shot.damage*=e.sirenPower;
        }
      }
      if(['defense','escort'].includes(roomType)&&defenseShip&&dist(e,defenseShip)<e.r+defenseShip.r){
        defenseShip.hp=Math.max(0,defenseShip.hp-(e.damage||18)*(e.sirenPower??1)*.42*dt*(challengeModifier?.enemyDamage||1));
        if(defenseShip.hp<=0){failDefense();return true;}
      }
      if(dist(e,player)<e.r+player.r+2)enemyContactDamage(e)
    }
  }
  resolveDefeatedEnemies();
  if(['horde','ambush'].includes(roomType)&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();return true}
}

function patrolReaction(e,text,drain=0){
  if(drain)energy=Math.max(0,energy+drain);
  burst(e.x,e.y,e.color,6);
  damageTexts.push({x:e.x,y:e.y-e.r-20,vx:0,vy:-22,life:.84,max:.84,text,color:e.color,crit:false});
}
