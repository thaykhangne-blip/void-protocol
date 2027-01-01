function updateSkillMissiles(dt){
  for(const m of skillMissiles){
    let target;
    if(m.lightFeather){
      target=trackAuralisTarget(m,dt,enemies,blackHole);
      if(!target)continue;
    }else{
      target=m.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:
      m.targetRef?.hp>0&&!(m.targetRef.delusion>0)?m.targetRef:m.targetId!=null?enemies.find(e=>e.hp>0&&!(e.delusion>0)&&e.id===m.targetId):null;
      if(!target&&!m.targetCore){
        let nearestDistance=Infinity;
        for(const e of enemies){
          if(e.hp<=0||e.delusion>0)continue;
          const d=dist(m,e);
          if(d<nearestDistance){nearestDistance=d;target=e;}
        }
        if(target){m.targetId=target.id??null;m.targetRef=target;}
      }
      if(!target&&blackHole&&!blackHole.inactive&&blackHole.hp>0)target=blackHole;
    }
    m.life-=dt;
    if(!target){
      m.x+=m.vx*dt;
      m.y+=m.vy*dt;
      continue;
    }
    const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy)||1,turn=Math.min(1,dt*6.5);
    const tx=dx/d*m.speed,ty=dy/d*m.speed;
    m.vx+=(tx-m.vx)*turn;
    m.vy+=(ty-m.vy)*turn;
    m.x+=m.vx*dt;
    m.y+=m.vy*dt;
    if(d<target.r+m.r+5){
      const crit=!m.voidWeaponSeed&&!m.lightFeather&&Math.random()<(m.critChance??0.25);
      const missileDamage=m.damage*(crit?Math.max(1.8,player.critDamage||1.8):1);
      weaponMissileHit(m,target);
      const tag=m.starfall?'STARFALL':m.lumoxFeather?'LUMOX FEATHER':m.elementalMissile?'ELEMENTAL NOVA':m.lightFeather?'DAWN FEATHER':m.voidWeaponSeed?'PREDATORY BLOOM':'HOMING';
      applyDamage(target,missileDamage,m.color||'#ffb84d',false,crit?tag+' CRIT':tag,false,m);
      burst(m.x,m.y,crit?'#fff0a8':(m.color||'#ffb84d'),crit?12:7);
      if(m.voidWeaponSeed&&m.voidWeaponSeedSplash){
        for(const nearby of enemies){
          if(nearby!==target&&nearby.hp>0&&dist(nearby,target)<=76){
            applyDamage(nearby,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');
            burst(nearby.x,nearby.y,'#aaffb2',5);
          }
        }
        if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&target!==blackHole&&dist(blackHole,target)<=76){
          applyDamage(blackHole,missileDamage*.5,'#70e58a',false,'PREDATORY BLOOM SPLASH');
        }
      }
      // Only a confirmed hit can spend a pierce and start another flight.
      if(m.lightFeather&&m.extraPierce>0){
        m.hitTargets??=[];
        m.hitTargets.push(target===blackHole?'core':(target.id??target));
        let next=null,nextDistance=220;
        for(const e of enemies){
          if(e.hp<=0||e.inactive||m.hitTargets.includes(e.id??e)||e===target)continue;
          const d=dist(e,m);
          if(d<nextDistance){nextDistance=d;next=e;}
        }
        if(next){
          m.targetRef=next;
          m.targetId=next.id??null;
          m.targetCore=false;
          m.x=target.x;
          m.y=target.y;
          m.life=Math.max(m.life,.1);
          m.extraPierce--;
          m.damage*=.5;
          continue;
        }
      }
      m.life=0;
    }
  }

  skillMissiles=skillMissiles.filter(m=>m.life>0&&m.x>-20&&m.x<W+20&&m.y>-20&&m.y<H+20);
}
