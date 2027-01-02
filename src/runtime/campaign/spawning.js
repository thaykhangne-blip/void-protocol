function enemyApproach(){
  const point=approachPoint(W,H,movement);
  // When the ship is far behind, reinforcements still attack its perimeter.
  if(defenseShip&&(defenseShip.x<0||defenseShip.y<0||defenseShip.x>W||defenseShip.y>H)){
    // Reject positions in view, including when the ship just crossed an edge.
    const x=point.x+defenseShip.x-W/2,y=point.y+defenseShip.y-H/2;
    if(x<-36||x>W+36||y<-36||y>H+36){point.x=x;point.y=y;}
  }
  if(Math.hypot(point.x-player.x,point.y-player.y)<150){
    point.x=player.x<W/2?W+38:-38;
  }
  return point;
}

function spawnEnemy(entry,forced=null){
  if(enemies.length>=fleetSlots(blackHole))return false;
  if(currentWorld===-1)return false;
  const {x,y}=entry||enemyApproach();
  const allEnemySpecs=world().enemies;
  let enemyPool;
  {
    const roleUnlockRoom={chaser:1,runner:1,shooter:1,tank:5,hunter:8,artillery:11,rammer:14,warden:9};
    enemyPool=allEnemySpecs.filter(spec=>(roleUnlockRoom[spec.role]??20)<=room);
    if(room>=20)enemyPool=allEnemySpecs;
  }
  const spec=forced||pick(patrolPool(enemyPool,enemies,room,'room'));
  const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;
  const lateSpeedFactor=currentWorld===-1||room<10?1:1.05+(room-10)*.012;
  const nexusUpgrades=saveData.coreUpgrades||{};
  const nexusThreatBonus=Math.min(.42,(Number(nexusUpgrades.atk)||0)*.035+(Number(nexusUpgrades.rate)||0)*.018+(Number(nexusUpgrades.hull)||0)*.012+(Number(nexusUpgrades.armor)||0)*.012+(Number(nexusUpgrades.speed)||0)*.01);
  const runThreatBonus=Math.min(.24,Math.max(0,level-1)*.006);
  const scale=(1+room*.078+(level-1)*.07+Math.pow(room/20,2)*.08)*(currentWorld===-1?.48:(1+currentWorld*.19+Math.pow(currentWorld,2)*.018))*(1+nexusThreatBonus+runThreatBonus)*lateStageFactor*(challengeModifier?.enemyHp||1);
  const baseHp=['tank','warden'].includes(spec.role)?48+room*3.2:['shooter','artillery'].includes(spec.role)?34+room*2.5:29+room*2.2;
  const hp=Math.round(baseHp*scale*spec.hp);
  const speedBase=({shooter:58,artillery:48,tank:rand(42,55),warden:47,rammer:rand(65,78),hunter:rand(112,132),runner:rand(105,124)})[spec.role]??rand(72,94);
  const damageBase=({tank:22,warden:15,shooter:12,artillery:16,runner:15,hunter:16,rammer:21})[spec.role]??17;
  const enemy={
    id:'enemy-'+Math.random().toString(36).slice(2),
    x,
    y,
    r:['tank','warden'].includes(spec.role)?12:['shooter','artillery'].includes(spec.role)?9:8,
    hp,
    maxHp:hp,
    speed:(speedBase+room*(['tank','warden'].includes(spec.role)?.5:1.2))*spec.speed*(currentWorld===-1?.78:(1+Math.min(.28,level*.008)+room*.001+currentWorld*.018))*lateSpeedFactor,
    damage:damageBase*(1+room*.021+(level-1)*.028+Math.pow(room/20,2)*.045)*(currentWorld===-1?.42:(1+currentWorld*.065+Math.pow(currentWorld,2)*.012))*(1+Math.min(.22,nexusThreatBonus*.55+runThreatBonus*.45))*lateDamageFactor*spec.damage*(challengeModifier?.enemyDamage||1),
    type:spec.type,
    role:spec.role,
    color:spec.color,
    cd:rand(.8,1.6),
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    telegraph:0,
    shieldHp:0,
    shieldMax:0,
    shieldPulse:rand(.5,1.6),
    chargeTime:0,
    chargeWindup:0,
    chargeX:0,
    chargeY:0,
    chargeVx:0,
    chargeVy:0
  };
  if(roomType==='challenge'){
    enemy.isElite=true;
    enemy.hp=Math.round(enemy.hp*2.15);
    enemy.maxHp=enemy.hp;
    enemy.damage*=1.7;
    enemy.speed*=1.12;
    enemy.shieldMax=Math.round(enemy.hp*.22);
    enemy.shieldHp=enemy.shieldMax;
  }
  if(hardModeActive()){
    enemy.hp=Math.round(enemy.hp*1.65);
    enemy.maxHp=enemy.hp;
    enemy.damage*=1.35;
    enemy.speed*=1.12;
    enemy.hardShieldTimer=rand(5,9);
    enemy.hardShieldActive=0;
    enemy.hardShieldCycle=rand(11,15);
  }
  if(spec.role==='mimic'){enemy.inactive=true;enemy.baitTime=8;}
  enemy.armor=enemyArmor(enemy);
  enemies.push(enemy);
  return enemy;
}

function spawnBossMinion(kind='mini'){
  if(enemies.length>=fleetSlots(blackHole))return;
  if(!player||!blackHole||enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length>=20)return;
  const angle=rand(0,Math.PI*2),radius=blackHole.hollowSun?blackHole.r+30:rand(90,155),x=blackHole.x+Math.cos(angle)*radius,y=blackHole.y+Math.sin(angle)*radius;
  const scale=(1+room*.065+Math.max(0,level-1)*.055)*(1+Math.max(0,currentWorld)*.16);
  const hp=Math.round((kind==='boss'?48:35)*scale*(kind==='boss'?10:8)),worldColors=['#ff865f','#80eaff','#8bffc7','#d5a0ff','#e2d17c'];
  const guardian={
    id:'guardian-minion-'+Math.random().toString(36).slice(2),
    x,
    y,
    r:kind==='boss'?10:9,
    hp,
    maxHp:hp,
    speed:(kind==='boss'?115:96)*(1+Math.max(0,currentWorld)*.08),
    damage:(kind==='boss'?16:12)*(1+room*.018+Math.max(0,level-1)*.025)*(1+Math.max(0,currentWorld)*.09),
    type:kind==='boss'?'SINGULARITY GUARD':'CORE WARDEN',
    role:'hunter',
    color:worldColors[Math.max(0,currentWorld)]||'#d5a0ff',
    cd:rand(.6,1.2),
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    telegraph:0,
    shieldHp:0,
    shieldMax:0,
    guardianMinion:true
  };
  if(hardModeActive()){
    guardian.hp=Math.round(guardian.hp*1.65);
    guardian.maxHp=guardian.hp;
    guardian.damage*=1.35;
    guardian.speed*=1.12;
    guardian.hardShieldTimer=rand(5,9);
    guardian.hardShieldActive=0;
    guardian.hardShieldCycle=rand(11,15);
  }
  guardian.armor=enemyArmor(guardian);
  enemies.push(guardian);
  burst(x,y,worldColors[Math.max(0,currentWorld)]||'#d5a0ff',9);
  sfx('portal');
}

function applyWorldBossDebuff(bh){
  if(!player||!bh)return;
  const worldIndex=Math.max(0,currentWorld);
  if(worldIndex===0){
    player.burn=Math.max(player.burn||0,3.5);
    player.burnDps=Math.max(player.burnDps||0,Math.max(4,player.maxHp*.025));
    burst(player.x,player.y,'#ff9c65',12);
    notify('BOSS CURSE · IGNITED');
  }else if(worldIndex===1){
    player.frozen=Math.max(player.frozen||0,1.1);
    player.slow=Math.max(player.slow||0,2.4);
    burst(player.x,player.y,'#8cecff',14);
    notify('BOSS CURSE · FROSTBOUND');
  }else if(worldIndex===2){
    player.bound=Math.max(player.bound||0,1.8);
    burst(player.x,player.y,'#8bffc7',14);
    notify('BOSS CURSE · ROOT BIND');
  }else{
    const angle=Math.atan2(player.y-bh.y,player.x-bh.x);
    for(let i=0;i<3;i++){
      const a=angle+(i-1)*.32;
      enemyShots.push({sourceId:'singularity',x:bh.x+Math.cos(a)*bh.r,y:bh.y+Math.sin(a)*bh.r,vx:Math.cos(a)*235,vy:Math.sin(a)*235,r:6,life:4,color:'#d6a0ff',attack:'curse',launchLife:4,homing:true,turnRate:2.2,damage:(18+currentWorld*4)*(bh.sirenPower??1)});
    }
    burst(bh.x,bh.y,'#d6a0ff',12);
    notify('BOSS CURSE · HOMING MISSILES');
  }
  sfx('boss_curse');
}

function campaignBossName(step,sector=currentWorld){
  return campaignTitan(sector,step)?.type||
  ['CINDER JUGGERNAUT','CRYO WARDEN','VERDANT EXECUTIONER','RIFT COLOSSUS'][sector]||'VOID CHAMPION';
}

function spawnMiniBoss(){
  if(enemies.length>=fleetSlots(blackHole))return;
  const lateStageFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const lateDamageFactor=currentWorld===-1||room<10?1:1.15+(room-10)*.045+Math.pow((room-10)/10,2)*.15;
  const hp=Math.round((620+room*58+Math.pow(room,1.2)*2)*(1+(level-1)*.078)*(1+currentWorld*.22+Math.pow(currentWorld,2)*.012)*lateStageFactor*(player.ascension>=15?1.08:1));
  const colors=['#ff754f','#78eaff','#86ffc2','#d4a0ff'];
  const color=colors[currentWorld]||'#d4a0ff';
  const miniBoss={
    id:'miniboss-'+currentWorld+'-'+room+'-'+Math.random().toString(36).slice(2),
    x:player.x<W/2?W-70:70,
    y:rand(90,H-90),
    r:23,
    hp,
    maxHp:hp,
    speed:(48+room*.7+currentWorld*5)*(1+Math.min(.15,(level-1)*.004)+currentWorld*.025)*(currentWorld!==-1&&room>=10?1.05+(room-10)*.012:1),
    damage:(24+room*.65+currentWorld*5)*(1+(level-1)*.025)*(1+currentWorld*.04)*lateDamageFactor,
    type:campaignBossName(room),
    role:'miniboss',
    isMiniBoss:true,
    color,
    cd:1.25,
    slow:0,
    burn:0,
    frostStacks:0,
    frozen:0,
    minionTimer:2.2,
    shieldTriggered:false,
    shieldHp:0,
    shieldMax:0,
    shieldPulse:0,
    shieldCooldown:rand(7,11),
    shieldRecasts:0
  };
  const titan=campaignTitan(currentWorld,room);
  if(titan){
    Object.assign(miniBoss,titan);
    const inset=Math.ceil((titan.span||titan.r*4.1)/2)+4;
    miniBoss.x=player.x<W/2?W-inset:inset;
    miniBoss.y=Math.max(inset,Math.min(H-inset,miniBoss.y));
  }
  if(hardModeActive()){
    miniBoss.hp=Math.round(miniBoss.hp*1.65);
    miniBoss.maxHp=miniBoss.hp;
    miniBoss.damage*=1.35;
    miniBoss.speed*=1.12;
  }
  miniBoss.armor=enemyArmor(miniBoss);
  enemies.push(miniBoss);
}
