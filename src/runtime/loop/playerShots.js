function applyFrostArrow(e,b){
  if(core?.id==='frost'&&player?.voidWeaponPassive==='stillpoint'&&(e.frozen||0)>0&&!b.fromVoidWeapon){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const shatterDamage=player.damage*([1,1.25,1.5,1.75,2][rank-1]);
    applyDamage(e,shatterDamage,'#e8fdff',false,'GLACIAL SHATTER');
    skillFx.push({type:'frostPulse',x:e.x,y:e.y,life:.32,max:.32,radius:(e.r||10)+35,color:'#8cecff'});
    burst(e.x,e.y,'#e8fdff',12);
    const chill=[1,1,2,2,3][rank-1];
    for(const nearby of enemies){
      if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=(e.r||10)+45){
        nearby.frostStacks=(nearby.frostStacks||0)+chill;
        nearby.slow=Math.max(nearby.slow||0,1.5);
        if(nearby.frostStacks>=5){nearby.frostStacks=0;nearby.frozen=Math.max(nearby.frozen||0,1.25);}
      }
    }
    if(blackHole&&blackHole!==e&&!blackHole.inactive&&blackHole.hp>0&&dist(e,blackHole)<=(e.r||10)+45){
      blackHole.frostStacks=(blackHole.frostStacks||0)+chill;
      blackHole.slow=Math.max(blackHole.slow||0,1.5);
      if(blackHole.frostStacks>=5){blackHole.frostStacks=0;blackHole.frozen=Math.max(blackHole.frozen||0,1.25);}
    }
  }
  if(arrowChill(e)){notify('FROZEN · '+(e===blackHole?'SINGULARITY':e.type.toUpperCase()));burst(e.x,e.y,'#c9f8ff',10)}else burst(e.x,e.y,'#8cecff',5);
}

function updatePlayerShots(dt,bh){
  for(const beam of lasers){
    beam.life-=dt;
    beam.tickTimer-=dt;
    while(beam.ticks>0&&beam.tickTimer<=0){
      const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;
      const beamHits=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&e!==beam.fromEnemy&&pointSegmentDistance(e.x,e.y,beam.x,beam.y,x2,y2)<=e.r+beam.hitRadius).sort((a,b)=>((a.x-beam.x)*beam.vx+(a.y-beam.y)*beam.vy)-((b.x-beam.x)*beam.vx+(b.y-beam.y)*beam.vy));
      player.novaLaserCritBonus=core?.id==='nova'?beamHits.length*.12:0;
      let pierceIndex=0;
      for(const e of beamHits){
        if(e.hp>0){
          const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
          const lineBonus=player?.voidWeaponPassive==='eventide-array'&&!beam.isSideCannon?(beam.voidWeaponEnhanced?1+4*([.12,.15,.18,.21,.24][rank-1]):1+Math.min(4,pierceIndex)*([.12,.15,.18,.21,.24][rank-1])):1;
          applyDamage(e,beam.damage*lineBonus,beam.color,true,beam.voidWeaponEnhanced?'EVENTIDE ARRAY · AETHER':'AETHER',false,beam);
          pierceIndex++;
          if(!beam.ricochetChecked&&(beam.ricochetsLeft??(player.ricochet||0))>0){
            beam.ricochetChecked=true;
            const next=enemies.filter(o=>o!==e&&o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(e,a)-dist(e,b))[0];
            if(next){
              const ra=Math.atan2(next.y-e.y,next.x-e.x),vx=Math.cos(ra),vy=Math.sin(ra),length=dist(e,next)+next.r+8;
              lasers.push({
                x:e.x,
                y:e.y,
                angle:ra,
                vx,
                vy,
                length,
                damage:beam.damage*.65,
                color:beam.color,
                life:.13,
                maxLife:.13,
                ticks:1,
                tickTimer:0,
                hitRadius:beam.hitRadius,
                ricochetsLeft:(beam.ricochetsLeft??(player.ricochet||0))-1,
                ricochetChecked:false,
                isRicochet:true,
                fromEnemy:e
              });
              burst(e.x,e.y,beam.color,4)
            }
          }
          if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);
          if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,beam.damage);
          if(element?.name==='VOID')applyDamage(e,2,element.color,true,'VOID');
        }
      }
      if(!bh.inactive&&pointSegmentDistance(bh.x,bh.y,beam.x,beam.y,x2,y2)<=bh.r+beam.hitRadius)applyDamage(bh,beam.damage,beam.color,true,'AETHER');
      player.novaLaserCritBonus=0;
      beam.ticks--;
      beam.tickTimer+=.065;
    }
  }
  compactEffectsByLife(lasers);
  if(bullets.length){
    const projectileCollisionCellSize=128,projectileCollisionGrid=new Map();
    let maxProjectileRadius=0;
    for(const projectile of bullets){if(Number.isFinite(projectile.r))maxProjectileRadius=Math.max(maxProjectileRadius,projectile.r);}
    for(const enemy of enemies){
      if(enemy.hp<=0||enemy.delusion>0)continue;
      const reach=(enemy.r||0)+maxProjectileRadius,minX=Math.floor((enemy.x-reach)/projectileCollisionCellSize),maxX=Math.floor((enemy.x+reach)/projectileCollisionCellSize),minY=Math.floor((enemy.y-reach)/projectileCollisionCellSize),maxY=Math.floor((enemy.y+reach)/projectileCollisionCellSize);
      for(let gx=minX;gx<=maxX;gx++){
        for(let gy=minY;gy<=maxY;gy++){
          const key=gx+','+gy;
          let bucket=projectileCollisionGrid.get(key);
          if(!bucket){bucket=[];projectileCollisionGrid.set(key,bucket);}
          bucket.push(enemy);
        }
      }
    }
    for(let b of bullets){
      const barrage=b.fromVoidWeapon&&b.type==='voidWeaponFireball';
      let travel=dt;
      if(barrage)travel=guideCinderFireball(b,dt,enemies,bh);
      else if(b.vengeanceBonusProjectile||(player?.homingProjectiles||0)>0){
        if(!Object.prototype.hasOwnProperty.call(b,'homingTargetLocked')){
          b.homingTargetLocked=true;
          b.homingTarget=getPriorityTarget(player,CORE_TARGET_RANGE,b.hitEnemies||[])||null;
          b.homingTargetLost=false;
        }
        const homingTarget=b.homingTarget;
        if(homingTarget&&!b.homingTargetLost){
          if(homingTarget.hp<=0||homingTarget.inactive||homingTarget.delusion>0){b.homingTargetLost=true;b.homingTarget=null;}else{
            const speed=Math.hypot(b.vx,b.vy)||player.shotSpeed||300,currentAngle=Math.atan2(b.vy,b.vx),targetAngle=Math.atan2(homingTarget.y-b.y,homingTarget.x-b.x),delta=Math.atan2(Math.sin(targetAngle-currentAngle),Math.cos(targetAngle-currentAngle)),turn=Math.max(-5.5*dt,Math.min(5.5*dt,delta)),angle=currentAngle+turn;
            b.vx=Math.cos(angle)*speed;
            b.vy=Math.sin(angle)*speed;
          }
        }
      }
      if(Number.isFinite(b.rangeLeft)){
        if(b.rangeLeft<=0){b.life=0;continue;}
        const speed=Math.hypot(b.vx,b.vy)||1;
        travel=Math.min(travel,b.rangeLeft/speed);
        b.rangeLeft=Math.max(0,b.rangeLeft-speed*travel);
      }
      b.x+=b.vx*travel;
      b.y+=b.vy*travel;
      b.life-=dt;
      // A bystander cannot intercept a locked fireball or claim a lost lock.
      if(barrage&&!b.homingTarget)continue;
      const bulletCellKey=Math.floor(b.x/projectileCollisionCellSize)+','+Math.floor(b.y/projectileCollisionCellSize);
      const collisionCandidates=projectileCollisionGrid.get(bulletCellKey)||[];
      for(let e of collisionCandidates){
        if(barrage&&e!==b.homingTarget)continue;
        if(e.hp>0&&!(b.hitEnemies||[]).includes(e)&&dist(b,e)<e.r+b.r){
          (b.hitEnemies||(b.hitEnemies=[])).push(e);
          if(player?.homingProjectiles&&b.pierce>0)b.homingTarget=null;
          if(core?.id==='elemental'&&b.prismElement){
            const boosted=(player.elementalEmpowerTimer||0)>0;
            applyElementalStrike(e,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);
            applyElementalAutoSplash(e,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));
          }else{
            if(b.fromVoidWeapon){
              applyDamage(e,b.damage,b.color,true,'INFERNAL BARRAGE',false,b);
              e.burn=Math.max(e.burn||0,2.6);
              e.burnDps=Math.max(e.burnDps||0,Math.max(8,(player.damage||10)*.45)*(player.burnMult||1));
              e.burnFx=0;
              e.burnTick=0;
              e.burnPending=0;
              const splashRadius=62;
              for(const nearby of enemies){
                if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=splashRadius){
                  applyDamage(nearby,b.damage*.45,'#ff9c65',false,'INFERNAL BARRAGE SPLASH');
                  nearby.burn=Math.max(nearby.burn||0,2);
                  nearby.burnDps=Math.max(nearby.burnDps||0,(player.damage||10)*.24);
                  nearby.burnFx=0;
                }
              }
              burst(e.x,e.y,'#ff5a36',9);
            }else{
              if(b.type==='aether')player.novaLaserCritBonus=(b.aetherPierceCount||0)*.12;
              applyDamage(e,b.damage,b.color,true,b.type==='aether'?'AETHER':b.vengeanceBlade?'CRIMSON REAVER':'',(!!b.forceCrit||(core?.id==='frost'&&(player?.frostEmpowerTimer||0)>0)),b);
              if(core?.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon)burningFireball(e);
              if(b.frostEmpowered)shatterCrystalArrow(e,b);
              if(b.type==='aether'){
                player.novaLaserCritBonus=0;
                b.aetherPierceCount=(b.aetherPierceCount||0)+1;
                if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);
              }
            }
            if(b.vengeanceBlade){
              crimsonBladeHit(e);
              if(!b.vengeanceBonusProjectile){
                player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;
                if(player.vengeanceAutoHitCount>=2){
                  player.vengeanceAutoHitCount=0;
                  const bonusTarget=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);
                  if(bonusTarget){
                    const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;
                    for(let shot=0;shot<bonusCount;shot++){
                      const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;
                      bullets.push({
                        x:originX,
                        y:originY,
                        vx:Math.cos(angle)*player.shotSpeed*.9,
                        vy:Math.sin(angle)*player.shotSpeed*.9,
                        r:2.5,
                        life:2,
                        rangeLeft:CORE_TARGET_RANGE*1.5,
                        damage:player.damage*.75,
                        color:'#ff304f',
                        type:'crimson',
                        pierce:1,
                        hitEnemies:[],
                        vengeanceBlade:true,
                        vengeanceBonusProjectile:true,
                        homingTarget:bonusTarget,
                        homingTargetLocked:true,
                        homingTargetLost:false
                      });
                    }
                  }
                }
              }
              burst(e.x,e.y,'#ff304f',10);
              burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);
              const impact={type:'vengeanceCrescentImpact',x:e.x,y:e.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(24,e.r*1.9),color:'#ff304f'};
              skillFx.push(impact);
              for(const nearby of enemies){
                if(nearby!==e&&nearby.hp>0&&!(nearby.delusion>0)&&dist(e,nearby)<=108&&!(b.hitEnemies||[]).includes(nearby)){
                  (b.hitEnemies||(b.hitEnemies=[])).push(nearby);
                  (impact.cleaves??=[]).push({dx:nearby.x-e.x,dy:nearby.y-e.y});
                  applyBladeBleed(nearby,1);
                  applyDamage(nearby,b.damage*.55,'#ff526b',true,'CRIMSON REAVER CLEAVE');
                  burst(nearby.x,nearby.y,'#ff526b',5);
                }
              }
            }
            if(b.elementalSummon&&b.sourceCore==='ember'){e.burn=Math.max(e.burn||0,3);e.burnDps=Math.max(e.burnDps||0,b.damage*.22);burst(e.x,e.y,'#ff4b2e',5);}
            if(b.elementalSummon&&b.sourceCore==='frost'){
              e.frostStacks=(e.frostStacks||0)+1;
              e.slow=Math.max(e.slow||0,1.8);
              if(e.frostStacks>=5){
                e.frostStacks=0;
                e.frozen=Math.max(e.frozen||0,1.15);
                applyDamage(e,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');
                burst(e.x,e.y,'#e8fdff',9);
              }else burst(e.x,e.y,'#8cecff',4);
            }
          }
          if(b.natureDroneVine){
            e.vineBound=Math.max(e.vineBound||0,2);
            skillFx.push({type:'natureVine',x:b.x,y:b.y,tx:e.x,ty:e.y,life:.22,max:.22});
            skillFx.push({type:'vineImpact',x:e.x,y:e.y,life:.28,max:.28,radius:e.r+10});
            burst(e.x,e.y,'#70e58a',5);
          }
          if((b.ricochetsLeft??(player.ricochet||0))>0){
            const remainingBounces=(b.ricochetsLeft??(player.ricochet||0))-1;
            const next=enemies.filter(o=>o!==e&&o.hp>0&&!(o.delusion>0)&&!(b.hitEnemies||[]).includes(o)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,c)=>dist(e,a)-dist(e,c))[0];
            if(next){
              const ra=Math.atan2(next.y-e.y,next.x-e.x);
              bullets.push({
                x:e.x,
                y:e.y,
                vx:Math.cos(ra)*Math.max(250,player.shotSpeed*1.25),
                vy:Math.sin(ra)*Math.max(250,player.shotSpeed*1.25),
                r:b.r,
                damage:b.damage*.65,
                color:b.color,
                type:b.type,
                life:1.25,
                rangeLeft:Math.min(RICOCHET_LINK_RANGE,dist(e,next)+next.r+8),
                pierce:0,
                hitEnemies:[e],
                ricochetsLeft:remainingBounces,
                isRicochet:true,
                homingTarget:player?.homingProjectiles?next:null,
                homingTargetLocked:!!player?.homingProjectiles,
                homingTargetLost:false
              });
              burst(e.x,e.y,b.color,4)
            }
          }
          if((b.pierce||0)>0)b.pierce--;else b.life=0;
          if(core?.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon){
            ignite(e,Math.max(8,player.damage*.60));
          }else if(core?.id==='ember'||element?.name==='FIRE'){
            e.burn=Math.max(e.burn||0,core?.id==='ember'?2.4:2.1);
            e.burnDps=Math.max(e.burnDps||0,(core?.id==='ember'?8:10)*(player.burnMult||1));
            e.burnFx=0;
            e.burnTick=0;
            e.burnPending=0;
          }
          if(element?.name==='FROST'||core?.id==='frost'){
            applyFrostArrow(e,b);
          }
          skillFx.push({type:'autoAttackImpact',x:e.x,y:e.y,life:.22,max:.22,radius:Math.max(10,(e.r||8)+5),color:b.color||'#8cecff'});
          burst(e.x,e.y,b.color||'#8cecff',5);
          if(core?.id==='remielle')applyLumineBuildup(e);
          if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,b.damage);
          if(element?.name==='VOID'){applyDamage(e,2,element.color,true,'VOID');}
          burst(b.x,b.y,b.color,3);
          break
        }
      }
      if(b.life>0&&(!barrage||b.homingTarget===bh)&&!bh.inactive&&!b.hitEnemies?.includes(bh)&&dist(b,bh)<bh.r+b.r+2){
        if(core?.id==='elemental'&&b.prismElement){
          const boosted=(player.elementalEmpowerTimer||0)>0;
          applyElementalStrike(bh,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);
          applyElementalAutoSplash(bh,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));
        }else{
          applyDamage(bh,b.damage,b.color,true,b.fromVoidWeapon?'INFERNAL BARRAGE':b.vengeanceBlade?'CRIMSON REAVER':'',!!b.forceCrit,b);
          if(b.frostEmpowered)shatterCrystalArrow(bh,b);
          if(core?.id==='frost'&&b.type==='ice')applyFrostArrow(bh,b);
          if(core.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon){
            burningFireball(bh);
            ignite(bh,Math.max(8,player.damage*.60));
          }
        }
        if(b.vengeanceBlade){
          crimsonBladeHit(bh);
          if(!b.vengeanceBonusProjectile){
            player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;
            if(player.vengeanceAutoHitCount>=2){
              player.vengeanceAutoHitCount=0;
              const bonusTarget=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);
              if(bonusTarget){
                const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;
                for(let shot=0;shot<bonusCount;shot++){
                  const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;
                  bullets.push({
                    x:originX,
                    y:originY,
                    vx:Math.cos(angle)*player.shotSpeed*.9,
                    vy:Math.sin(angle)*player.shotSpeed*.9,
                    r:2.5,
                    life:2,
                    rangeLeft:CORE_TARGET_RANGE*1.5,
                    damage:player.damage*.75,
                    color:'#ff304f',
                    type:'crimson',
                    pierce:1,
                    hitEnemies:[],
                    vengeanceBlade:true,
                    vengeanceBonusProjectile:true,
                    homingTarget:bonusTarget,
                    homingTargetLocked:true,
                    homingTargetLost:false
                  });
                }
              }
            }
          }
          burst(bh.x,bh.y,'#ff304f',12);
          burst(bh.x+rand(-5,5),bh.y+rand(-5,5),'#ffd3dc',4);
          skillFx.push({type:'vengeanceCrescentImpact',x:bh.x,y:bh.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(28,bh.r*.7),color:'#ff304f'});
        }
        if(b.elementalSummon&&b.sourceCore==='ember'){
          bh.burn=Math.max(bh.burn||0,3);
          bh.burnDps=Math.max(bh.burnDps||0,b.damage*.22);
          burst(bh.x,bh.y,'#ff4b2e',5);
        }
        if(b.elementalSummon&&b.sourceCore==='frost'){
          bh.frostStacks=(bh.frostStacks||0)+1;
          bh.slow=Math.max(bh.slow||0,1.8);
          if(bh.frostStacks>=5){
            bh.frostStacks=0;
            bh.frozen=Math.max(bh.frozen||0,1.15);
            applyDamage(bh,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');
            burst(bh.x,bh.y,'#e8fdff',9);
          }else burst(bh.x,bh.y,'#8cecff',4);
        }
        skillFx.push({type:'autoAttackImpact',x:bh.x,y:bh.y,life:.22,max:.22,radius:Math.max(14,(bh.r||12)*.45),color:b.color||'#8cecff'});
        burst(bh.x,bh.y,b.color||'#8cecff',6);
        if(core?.id==='remielle')applyLumineBuildup(bh);
        b.life=0;
        burst(b.x,b.y,b.color,3)
      }
    }
    for(const b of bullets){
      if((b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10)&&!b.despawnFx){
        b.despawnFx=true;
        skillFx.push({type:'autoProjectileFade',x:b.x,y:b.y,angle:Math.atan2(b.vy,b.vx),life:.22,max:.22,color:b.color||'#8cecff',shape:b.type||'default'});
      }
    }
    bullets=bullets.filter(b=>b.life>0&&b.x>-10&&b.x<W+10&&b.y>-10&&b.y<H+10);

  }
}
