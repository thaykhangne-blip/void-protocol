function updateAlliedDrones(dt){
  // Nature Core: persistent companion AI. Drones orbit the player, support healing/buffs, and fire visible thorn bolts.
  if(core?.id==='nature'&&player&&state==='playing'){
    player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-dt*(player.natureSeedling?1.2:1)/(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1));
    const natureChargeCap=Math.min(2,player.natureDroneCap||2);
    if(player.natureDroneChargeTimer<=0&&(player.natureDroneCharges||0)<natureChargeCap){
      player.natureDroneCharges=(player.natureDroneCharges||0)+1;
      player.natureDroneChargeTimer=player.natureDroneCharges<natureChargeCap?12:0;
    }
    natureDrones=natureDrones.filter(d=>d.hp>0);
    player.natureDrones=natureDrones;
    const guard=player.path==='Guardian',predator=player.path==='Predator';
    const focus=predator&&player.ascension>=15?enemies.find(t=>t.hp>0&&!(t.delusion>0)&&(t.rooted>0||t.vineBound>0)&&withinCoreRange(player,t)):null;
    natureDrones.forEach((d,i)=>{
      d.guardTime=Math.max(0,(d.guardTime||0)-dt);
      d.empowerTimer=Math.max(0,(d.empowerTimer||0)-dt);
      d.empowered=(d.empowerTimer||0)>0;
      d.angle=(d.angle||0)+dt*(d.type==='support'?.9:1.3);
      const radius=player.ascension>=20&&player.natureUltBuffTimer>0?106:guard?34:predator?72:42;
      const angle=player.path?natureDrones[0].angle+2*Math.PI*i/natureDrones.length:d.angle+i*Math.PI;
      const tx=player.x+Math.cos(angle)*radius,ty=player.y+Math.sin(angle)*radius*.78;
      d.x+=(tx-d.x)*Math.min(1,dt*4);
      d.y+=(ty-d.y)*Math.min(1,dt*4);
      d.attackTimer=(d.attackTimer||0)-dt;
      d.healTimer=(d.healTimer||0)-dt;
      if(d.type==='support'){
        if(d.healTimer<=0){
          if(player.pollenArmor)relicState().pollen=true;
          if(player.sapReturn&&player.natureDroneChargeTimer>0)player.natureDroneChargeTimer=Math.max(0,player.natureDroneChargeTimer-.6);
          if(player.taproot){
            const target=nearestRelicTarget(player,200);
            if(target){
              target.vineBound=Math.max(1,target.vineBound||0);
              dashEffect('nature',target,24,false,d);
            }
          }
          d.healTimer=Math.max(.25,1.5-(player.natureSupportRateUpgrade||0)*.15-(player.natureUltBuffTimer>0?.45:0));
          addEnergy(.5);
          const healAmount=(guard?1.25:1)*(player.natureOverdrive>0?5:3)*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?(player.natureUltHealMult||1):1);
          const healUnit=(unit,x,y,radius=10)=>{
            const before=unit.hp;
            unit.hp=Math.min(unit.maxHp,unit.hp+healAmount);
            const restored=unit.hp-before;
            if(restored>0){
              damageTexts.push({x:x+rand(-4,4),y:y-radius-10,vx:rand(-5,5),vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#70e58a',crit:false});
              burst(x,y-radius*.25,'#70e58a',3);
            }
            return restored;
          };
          excessHealing(healAmount-Math.max(0,player.maxHp-player.hp));
          healUnit(player,player.x,player.y,player.r);
          for(const ally of natureDrones){
            healUnit(ally,ally.x,ally.y,9);
            skillFx.push({type:'natureHeal',x:ally.x,y:ally.y,life:.55,max:.55,radius:18,color:'#70e58a'});
          }
          player.natureAttackBuff=Math.max(player.natureAttackBuff||0,2.5);
          skillFx.push({type:'natureHeal',x:player.x,y:player.y,life:.55,max:.55,radius:25,color:'#70e58a'});
        }
      }
      else if(d.attackTimer<=0){
        const inRange=e=>e&&e.hp>0&&!e.inactive&&!(e.delusion>0)&&withinCoreRange(player,e)&&dist(d,e)<=CORE_TARGET_RANGE;
        const priorityTargets=enemies.filter(e=>inRange(e)&&(e.isMiniBoss||e.isBoss||e.role==='boss'||e.role==='miniboss'));
        const singularityTarget=blackHole&&inRange(blackHole)?blackHole:null;
        const objectiveTargets=[...priorityTargets,...(singularityTarget?[singularityTarget]:[])];
        const regularTargets=enemies.filter(e=>inRange(e)&&!priorityTargets.includes(e));
        const target=(focus&&inRange(focus)?focus:null)||objectiveTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0]||regularTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0];
        if(target){
          d.attackTimer=Math.max(.22,1.05-(player.natureDpsRateUpgrade||0)*.12-(player.natureUltBuffTimer>0?.25:0))/(predator?1.2:1);
          addEnergy(.5);
          const worldtreeBonus=player.natureWorldtreeProtocol?1+.20*Math.min(4,player.natureWorldtreeProtocol):1;
          bullets.push({
            x:d.x,
            y:d.y,
            vx:(target.x-d.x)/Math.max(1,dist(d,target))*420,
            vy:(target.y-d.y)/Math.max(1,dist(d,target))*420,
            // The pilot's damage already includes Verdant Overdrive.
            damage:player.damage*.48*(focus===target?1.4:1)*(d.empowered?1.25:1)*(1+(player.natureDpsDamageUpgrade||0)*.16)*worldtreeBonus,
            r:4.5,
            life:1.8,
            rangeLeft:CORE_TARGET_RANGE,
            color:'#70e58a',
            natureDroneShot:true,
            natureDroneVine:true,
            owner:'natureDrone'
          });
          skillFx.push({type:'natureMuzzle',x:d.x,y:d.y,life:.24,max:.24,radius:14,color:'#b5ffc0'});
        }
      }
    });
    if(player.natureOverdrive>0)player.natureOverdrive=Math.max(0,player.natureOverdrive-dt);
    if(player.natureUltBuffTimer>0){
      player.natureUltBuffTimer=Math.max(0,player.natureUltBuffTimer-dt);
      if(player.natureUltBuffTimer===0){
        player.damage/=player.natureUltDamageMult||1;
        player.fireRate/=player.natureUltRateMult||1;
        player.natureUltDamageMult=1;
        player.natureUltRateMult=1;
        player.natureUltHealMult=1;
      }
    }
  }
  if(player?.voidWeaponPassive==='verdant-covenant'&&core?.id==='nature'&&state==='playing'){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const cadence=[5,4,4,3,3][rank-1];
    const activeDrones=natureDrones.filter(d=>d.hp>0);
    if(!(player.voidWeaponPassiveTimer>0))player.voidWeaponPassiveTimer=cadence;
    player.voidWeaponPassiveTimer-=dt;
    if(player.voidWeaponPassiveTimer<=0){
      player.voidWeaponPassiveTimer=cadence;
      for(const drone of activeDrones){
        const target=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&withinCoreRange(player,e)&&dist(drone,e)<=CORE_TARGET_RANGE).sort((a,b)=>dist(drone,a)-dist(drone,b))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(drone,blackHole)<=CORE_TARGET_RANGE?blackHole:null);
        if(!target)continue;
        skillMissiles.push({x:drone.x,y:drone.y,vx:0,vy:0,speed:340,damage:player.damage*([.60,.72,.84,.96,1.08][rank-1]),life:4,targetId:target.id??null,targetCore:target===blackHole,color:'#70e58a',r:4,voidWeaponSeed:true,voidWeaponSeedSplash:activeDrones.length>=3});
        skillFx.push({type:'natureMuzzle',x:drone.x,y:drone.y,life:.22,max:.22,radius:12,color:'#b5ffc0'});
      }
    }
  }
}
