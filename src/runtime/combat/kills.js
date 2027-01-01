function killEnemy(e){
  if(!drill&&e.role){
    if(e.huntMark)trackSignalKill(e);
    if(enemies.some(other=>other.role==='parasite'))claimHusk(e,enemies);
    if(e.stolen)xpDrops.push({x:e.x,y:e.y,vx:0,vy:0,r:6,value:e.stolen,life:12,pulse:0});
    if(e.reanimated){burst(e.x,e.y,'#ccff69',9);return;}
    if(!e.isMiniBoss&&!e.guardianMinion&&core.id!=='corvus'&&Math.random()<.055){
      xpDrops.push({x:e.x,y:e.y,vx:0,vy:0,r:9,medkit:true,value:0,life:9,pulse:0});
    }
  }
  if(survival){
    if(state==='dead')return;
    creditKill(survival,roomTime,e);
    if(e.isMiniBoss)saveAt=0;
  }
  if(drill){
    drill.record('attack');
    burst(e.x,e.y,e.color,12);
    sfx('kill',(e.x-player.x)/CORE_TARGET_RANGE);
    return;
  }
  if(core?.id==='remielle'&&featherTraps.filter(f=>f.fromKillCrystal&&!f.hit&&f.life>0).length<5){
    featherTraps.push({x:e.x,y:e.y,age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true});
    burst(e.x,e.y,'#ffd8f0',5);
    sfx('crystal_spawn',(e.x-player.x)/CORE_TARGET_RANGE);
  }
  sfx('kill',(e.x-player.x)/CORE_TARGET_RANGE);
  addEnergy(survival?killEnergy(player):3+(player.energyOnKill||0));
  if(core.id==='corvus'&&player.carrionCall){
    const state=relicState();
    state.carrion=((state.carrion||0)+1)%5;
    if(!state.carrion)gainCrow();
  }
  addShards(Math.floor(rand(3,7)+(player.shardBonus||0)));
  if(e.isMiniBoss){
    runBanter.bossDefeated(player);
    const bonusShards=55+room*2;
    addShards(bonusShards);
    gainXP(70+room*7);
    notify(`${survival?e.type:'MINIBOSS'} DEFEATED · +${bonusShards} VOID SHARDS · BONUS XP`);
    supernovaBurst(e.x,e.y,e.r||22,e.color||'#fff',true);
  }
  if(core.id!=='corvus'&&player.lifeSiphon&&!(player.siphonCd>0)&&
  (player.hp<player.maxHp||player.vengeanceBloodConversion)){
    restoreHull(player.lifeSiphon);
    player.siphonCd=.5;
  }
  onRelicKill(e);
  if(e.burn>0&&player.emberAppetite)restoreHull(2);
  if(e.burn>0&&player.emberBackdraft){
    if(!(relicState().backdraftCd>0)){
      player.skillCooldown=Math.max(0,player.skillCooldown-.6);
      relicState().backdraftCd=.65;
    }
    const next=nearestRelicTarget(e,112);
    if(next){igniteFromRelic(next);dashEffect('ember',next,27,false,e);}
  }
  if(e.bleedDuration>0&&player.crimsonRedTide){
    grantVengeanceShield(3);
    const next=nearestRelicTarget(e,122);
    if(next){applyBladeBleed(next,1);dashEffect('vengeance',next,26,false,e);}
  }
  if(e.frozen>0&&player.frostColdSnap){
    dashEffect('frost',e,90);
    for(const other of enemies)if(other.hp>0&&other!==e&&dist(e,other)<=90){
      if(other.slow>0)other.frozen=Math.max(other.frozen||0,.8);
      other.slow=Math.max(other.slow||0,1.5);
      other.iced=true;
    }
  }
  if(core?.id==='ember'&&e.burn>0&&player.phoenixHeal)restoreHull(player.phoenixHeal);
  if(core?.id==='ember'&&e.burn>0&&player.burnSplash){
    for(const other of enemies){
      if(other!==e&&other.hp>0&&dist(e,other)<78){
        applyDamage(other,player.damage*.45,'#ff9c65',false,'ASHFALL');
        other.burn=Math.max(other.burn||0,1.8);
        other.burnDps=Math.max(other.burnDps||0,6*(player.burnMult||1));
        other.burnFx=0;
        other.burnTick=0;
        other.burnPending=0;
      }
    }
  }
  kills++;
  if(blackHole&&!blackHole.inactive){blackHole.kills=(blackHole.kills||0)+1;}
  if(['horde','ambush','challenge'].includes(roomType)&&!e.isMiniBoss){
    roomObjective.kills=(roomObjective.kills||0)+1;
    roomKills=roomObjective.kills;
    if(roomType==='challenge'&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();}
  }
  const rawValue=Math.round(9+room*1.4+level*.8);
  const remaining=Math.max(0,stageXpCap-stageXpEarned);
  const taper=Math.pow(Math.max(0,1-stageXpEarned/Math.max(1,stageXpCap)),0.65);
  const value=survival?survivalXP(level,e.isElite):Math.min(remaining,Math.max(0,Math.round(rawValue*taper)));
  if(value>0){
    stageXpEarned+=value;
    xpDrops.push({x:e.x,y:e.y,vx:rand(-28,28),vy:rand(-35,5),r:4,value,life:12,pulse:rand(0,6)})
  }
  if(e.isFinalBoss||e.isBoss||e.role==='boss')supernovaBurst(e.x,e.y,e.r||30,e.color||'#bd92ff',true);else if(e.isMiniBoss||e.role==='miniboss')supernovaBurst(e.x,e.y,e.r||22,e.color||'#aabaff',false);else burst(e.x,e.y,e.color||'#9cb5ff',7)
}
