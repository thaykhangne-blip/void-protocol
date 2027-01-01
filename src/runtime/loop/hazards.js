function updateHazardsAndDrops(dt){
  // Environmental hazards are indestructible and become more frequent in later worlds; cargo routes are especially exposed.
  const hazardTier=Math.max(0,currentWorld)+Math.max(0,Math.floor((room-1)/4));
  if(hazardHitCooldown>0)hazardHitCooldown=Math.max(0,hazardHitCooldown-dt);
  if(!drill&&!survival&&!blackHole?.hollowSun&&hazardTier>=1){
    hazardSpawnTimer-=dt;
    const hazardInterval=Math.max(1.25,4.6-hazardTier*.42-(roomType==='cargo'?1.05:0));
    if(hazardSpawnTimer<=0){
      hazardSpawnTimer=rand(hazardInterval*.72,hazardInterval*1.28);
      const edge=Math.floor(Math.random()*4),margin=28;
      let hx,hy;
      if(edge===0){hx=rand(0,W);hy=-margin}else if(edge===1){hx=W+margin;hy=rand(0,H)}else if(edge===2){hx=rand(0,W);hy=H+margin}else{hx=-margin;hy=rand(0,H)}
      const tx=rand(W*.12,W*.88),ty=rand(H*.12,H*.88),angle=Math.atan2(ty-hy,tx-hx)+rand(-.28,.28),speed=105+hazardTier*11+rand(0,40);
      environmentHazards.push({x:hx,y:hy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:rand(9,15)+Math.min(5,hazardTier),kind:Math.random()<.52?'comet':'debris',spin:rand(-3,3),angle:rand(0,Math.PI*2),life:10,color:Math.random()<.5?'#ff9b73':'#9eb8d6'});
    }
  }
  for(const h of environmentHazards){
    h.x+=h.vx*dt;
    h.y+=h.vy*dt;
    h.angle+=h.spin*dt;
    h.life-=dt;
    if(hazardHitCooldown<=0&&Math.hypot(player.x-h.x,player.y-h.y)<player.r+h.r+2){
      const rawDamage=Math.max(10,Math.round(player.maxHp*(roomType==='cargo'?.19:.15)));
      hazardHitCooldown=.85;
      damagePlayer(rawDamage,false);
      burst(h.x,h.y,'#ffb17a',9);
      notify(`ENVIRONMENTAL IMPACT · ${rawDamage} DAMAGE`);
      if(player.hp<=0)break;
    }
  }
  environmentHazards=environmentHazards.filter(h=>h.life>0&&h.x>-70&&h.x<W+70&&h.y>-70&&h.y<H+70);
  if(Math.random()<.8)coreTrail();
  for(const orb of xpDrops){
    orb.pulse+=dt*5;
    orb.life-=dt;
    if(orb.medkit){
      if(dist(player,orb)<player.r+orb.r+5){
        restoreHull(Math.ceil(player.maxHp*.06));orb.life=0;
        burst(orb.x,orb.y,'#66ffd5',7);sfx('xp');
      }
      continue;
    }
    attractXP(orb,player,dist(player,orb),dt);
    if(dist(player,orb)<player.r+orb.r+4){
      sfx('xp');
      gainXP(orb.value);
      orb.life=0;
      burst(orb.x,orb.y,'#ff79b8',4);
      if(state==='levelup'||state==='levelupIntro')break;
    }
  }
  compactEffectsByLife(xpDrops);
}
