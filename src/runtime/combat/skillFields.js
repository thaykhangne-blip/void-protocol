function updateSkillFields(dt){
  for(const fx of skillFx){
    const previousLife=fx.life;
    fx.life-=dt;
    advanceField(fx,dt,previousLife);
    if(fx.type==='aetherStasis'&&player.path==='Devourer'&&player.ascension>=15&&fx.phase!=='collapse')
      consumeWells(fx);
    if(fx.type==='frostField'){fx.x=player.x;fx.y=player.y;}
    if(fx.type==='aetherStasis'&&state==='playing'){
      const elapsed=fx.max-fx.life,stasisDuration=5+(fx.stasisBonus||0),remain=Math.max(0,stasisDuration-elapsed);
      if(elapsed<stasisDuration){
        // During stasis the field is anchored to the moving Aether core, not the cast location.
        fx.x=player.x;
        fx.y=player.y;
        fx.phase='stasis';
        fx.tickTimer=(fx.tickTimer||0)-dt;
        for(const e of enemies){
          if(e.hp<=0||dist(e,fx)>fx.radius+(e.r||0))continue;
          e.stunned=Math.max(e.stunned||0,Math.min(remain,dt*1.5));
          e.stunDamageTaken=1;
          if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage,'AETHER EVENT HORIZON STASIS');
        }
        if(fx.tickTimer<=0){
          if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius+blackHole.r)
            applyAetherPulse(blackHole,fx.damage,'AETHER EVENT HORIZON STASIS');
          fx.tickTimer=.32;
        }
        fx.soundPulseTimer=(fx.soundPulseTimer||0)-dt;
        if(fx.soundPulseTimer<=0){sfx('aether_black_sun_pulse');fx.soundPulseTimer=.92;}
      }else if(elapsed<stasisDuration+4+(fx.wellDurationBonus||0)){
        if(fx.phase!=='moving'){
          fx.phase='moving';
          fx.x=player.x;
          fx.y=player.y;
          // Prefer the singularity, then a boss. Otherwise aim at the densest enemy cluster.
          let aimTarget=blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:null;
          if(!aimTarget)aimTarget=enemies.filter(e=>e.hp>0&&(e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden')).sort((a,b)=>dist(player,a)-dist(player,b))[0]||null;
          let aimX=0,aimY=0;
          if(aimTarget){aimX=aimTarget.x-fx.x;aimY=aimTarget.y-fx.y;}
          else{
            const alive=enemies.filter(e=>e.hp>0);
            let best=null,bestCount=0;
            for(const candidate of alive){
              const group=alive.filter(e=>dist(candidate,e)<=145);
              if(group.length>bestCount){best=group;bestCount=group.length;}
            }
            if(best&&best.length){
              aimX=best.reduce((sum,e)=>sum+e.x,0)/best.length-fx.x;
              aimY=best.reduce((sum,e)=>sum+e.y,0)/best.length-fx.y;
            }
            else{const randomAngle=Math.random()*Math.PI*2;aimX=Math.cos(randomAngle);aimY=Math.sin(randomAngle);}
          }
          const aimLength=Math.hypot(aimX,aimY)||1;
          fx.vx=aimX/aimLength;
          fx.vy=aimY/aimLength;
          burst(fx.x,fx.y,'#fff7cf',14);
        }
        // Anchor the travelling field once it reaches a stationary objective.
        const pinned=blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,fx)<=blackHole.r+12;
        if(!pinned){
          fx.x+=fx.vx*185*dt;
          fx.y+=fx.vy*185*dt;
        }else if(fx.tickTimer<=dt)applyAetherPulse(blackHole,fx.damage*.65,'AETHER EVENT HORIZON GRAVITY');
        if(!roamingSector()){
          fx.x=Math.max(32,Math.min(W-32,fx.x));
          fx.y=Math.max(32,Math.min(H-32,fx.y));
        }
        fx.tickTimer=(fx.tickTimer||0)-dt;
        for(const e of enemies){
          if(e.hp<=0)continue;
          const dx=fx.x-e.x,dy=fx.y-e.y,d=Math.hypot(dx,dy)||1;
          if(d>=fx.radius)continue;
          const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',pull=(boss?64:285*(1+(player.aetherPullStrengthBonus||0)))*(1-d/fx.radius)*dt;
          e.x+=dx/d*pull;
          e.y+=dy/d*pull;
          if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.65:1),'AETHER EVENT HORIZON GRAVITY');
        }
        if(fx.tickTimer<=0)fx.tickTimer=.32;
      }else if(fx.phase!=='collapse'){
        fx.phase='collapse';
        collapseWake(fx);
        sfx('well_collapse',(fx.x-player.x)/CORE_TARGET_RANGE);
        burst(fx.x,fx.y,'#fff7cf',20);
        burst(fx.x,fx.y,'#050509',12);
        skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.72,max:.72,radius:fx.radius,color:'#fff0a6'});
        for(const e of enemies){
          if(e.hp<=0)continue;
          const d=dist(e,fx);
          if(d<fx.radius*1.12){
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,fx.collapseDamage*(boss?2:1)*(1-d/(fx.radius*1.12)*.35),'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,fx)<fx.radius+blackHole.r)applyDamage(blackHole,fx.collapseDamage*2,'#fff7cf',true,'AETHER EVENT HORIZON COLLAPSE');
      }
    }
    if(fx.type==='aetherBlackSun'&&state==='playing'){
      fx.x=player.x;
      fx.y=player.y;
      // Black Sun grants continuous invulnerability for the entire transformation.
      player.inv=Math.max(player.inv,dt+.05);
      fx.tickTimer=(fx.tickTimer||0)-dt;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;
        const blackSunRadius=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0));
        if(d2>=blackSunRadius*blackSunRadius)continue;
        const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
        const pull=(boss?72:430*(1+(player.aetherPullStrengthBonus||0)))*(1-d/blackSunRadius)*dt;
        e.x+=dx/d*pull;
        e.y+=dy/d*pull;
        if(d<=Math.max(32,player.r+18))fx.capturedEnemies.add(e.id??e);
        if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.75:.8),'BLACK SUN GRAVITY');
      }
      if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0)&&fx.tickTimer<=0)applyDamage(blackHole,fx.damage*.95,'#fff0a6',false,'BLACK SUN GRAVITY');
      if(fx.tickTimer<=0)fx.tickTimer=.32;
      if(previousLife>0&&fx.life<=0){
        collapseWake(fx);
        const capturedCount=Math.min(20,fx.capturedEnemies.size),collapseMultiplier=Math.min(2.5,1+capturedCount*.075+Math.min(.60,capturedCount*(player.aetherCollapsePerCaptureBonus||0)));
        sfx('aether_black_sun_collapse');
        burst(fx.x,fx.y,'#fff7cf',64);
        burst(fx.x,fx.y,'#fff0a6',48);
        burst(fx.x,fx.y,'#08070a',34);
        burst(fx.x,fx.y,'#ffffff',28);
        skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:fx.radius,color:'#fff7cf',ultimate:true});
        skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:fx.radius,color:'#fff0a6'});
        for(const e of enemies){
          if(e.hp<=0||dist(e,fx)>fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))*1.08)continue;
          const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
          const bossMultiplier=boss?2*(1+(player.aetherBossCollapseBonus||0)):1;
          applyDamage(e,Math.min(player.damage*12,fx.collapseDamage*collapseMultiplier*bossMultiplier)*(fx.massPower||1),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=fx.radius*(1+(player.aetherBlackSunRadiusBonus||0))+(blackHole.r||0))applyDamage(blackHole,Math.min(player.damage*16,fx.collapseDamage*collapseMultiplier*2*(1+(player.aetherBossCollapseBonus||0)))*(fx.massPower||1),'#fff7cf',true,'AETHER BLACK SUN COLLAPSE');
        if((player.aetherAftershockRank||0)>0){
          const secondaryRatio=.35*Math.min(1,player.aetherAftershockRank);
          for(const e of enemies){
            if(e.hp<=0)continue;
            const d=dist(e,fx);
            if(d>fx.radius*1.25||d<fx.radius*.42)continue;
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='boss'||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,Math.min(player.damage*4,fx.collapseDamage*collapseMultiplier*secondaryRatio*(boss?1.5:1)),'#fff0a6',false,'AETHER BLACK SUN AFTERSHOCK');
          }
          skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.85,max:.85,radius:fx.radius*1.25,color:'#fff0a6'});
        }
        notify('BLACK SUN COLLAPSE · '+capturedCount+' ENEMIES CONSUMED · '+Math.round((collapseMultiplier-1)*100)+'% BONUS DAMAGE',2);
      }
    }
    if((fx.type==='aetherWell'||fx.type==='aetherUltWell')&&state==='playing'){
      const isUlt=fx.type==='aetherUltWell',isWeapon=!!fx.weaponEnhanced,r=fx.radius||112,r2=r*r;
      fx.tickTimer=(fx.tickTimer||0)-dt;
      for(const e of enemies){
        if(e.hp<=0)continue;
        const dx=fx.x-e.x,dy=fx.y-e.y,d2=dx*dx+dy*dy;
        if(d2>=r2)continue;
        const d=Math.sqrt(d2)||1,boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden',falloff=1-d/r,pull=(boss?(isUlt?92:isWeapon?68:60):(isUlt?420:isWeapon?360:280))*falloff*dt;
        e.x+=dx/d*pull;
        e.y+=dy/d*pull;
        if(fx.tickTimer<=0)applyAetherPulse(e,fx.damage*(boss?.55:1),isUlt?'BLACK SUN GRAVITY':isWeapon?'EVENTIDE ARRAY GRAVITY':'AETHER GRAVITY');
      }
      const onObjective=isWeapon&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(fx,blackHole)<=r+blackHole.r;
      if(fx.tickTimer<=0){
        if(onObjective)applyAetherPulse(blackHole,fx.damage*.55,'EVENTIDE ARRAY GRAVITY');
        fx.tickTimer=.32;
      }
      if(previousLife>0&&fx.life<=0){
        collapseWake(fx);
        if(onObjective)applyDamage(blackHole,fx.collapseDamage,'#fff7cf',true,'EVENTIDE ARRAY COLLAPSE');
        if(!isUlt)sfx('well_collapse',(fx.x-player.x)/CORE_TARGET_RANGE);
        const trapped=enemies.filter(e=>e.hp>0&&dist(e,fx)<r*1.15).length,crowdMultiplier=isUlt?1+Math.min(6,Math.max(0,trapped-1))*.12:1;
        if(isUlt){
          burst(fx.x,fx.y,'#fff7cf',64);
          burst(fx.x,fx.y,'#fff0a6',48);
          burst(fx.x,fx.y,'#08070a',34);
          burst(fx.x,fx.y,'#ffffff',28);
          skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.78,max:.78,radius:r,color:'#fff7cf',ultimate:true});
          skillFx.push({type:'aetherShockwave',x:fx.x,y:fx.y,life:.62,max:.62,radius:r,color:'#fff0a6'});
        }
        for(const e of enemies){
          if(e.hp<=0)continue;
          const d=dist(e,fx);
          if(d<r*1.15){
            const boss=e.isMiniBoss||e.isFinalBoss||e.role==='miniboss'||e.role==='warden';
            applyDamage(e,fx.collapseDamage*crowdMultiplier*(boss?.65:1)*(1-d/(r*1.15)*.35),'#fff7cf',true,isUlt?'AETHER BLACK SUN COLLAPSE':'AETHER SINGULARITY COLLAPSE');
          }
        }
        if(!isUlt)skillFx.push({type:'aetherCollapse',x:fx.x,y:fx.y,life:.42,max:.42,radius:r,color:'#fff0a6',implosion:true,weaponEnhanced:isWeapon});
      }
    }
  }
  compactEffectsByLife(skillFx);
}
