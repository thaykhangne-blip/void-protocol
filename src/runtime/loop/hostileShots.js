// Stop immediately if a projectile destroys the convoy.
function updateHostileShots(dt,bh){
  const convoy=(roomType==='defense'||roomType==='escort')?defenseShip:null;
  const horizon=core.id==='nova'&&player.ascension>=20&&skillFx.find(f=>f.type==='horizon'&&f.life>0);
  const guard=player.path==='Guardian'&&player.ascension>=15;
  for(const b of enemyShots){
    if(b.life<=0)continue;
    const step=Math.min(dt,b.life);
    if(horizon){
      const d=dist(horizon,b);
      if(d<22){b.life=0;burst(b.x,b.y,'#fff3a2',2);continue;}
      if(d<horizon.radius){
        const pull=step*1500*(1-d/horizon.radius)/d;
        b.vx+=(horizon.x-b.x)*pull;
        b.vy+=(horizon.y-b.y)*pull;
      }
    }
    if(guard){
      const drone=natureDrones.find(d=>d.hp>0&&!d.guardTime&&pointSegmentDistance(d.x,d.y,b.x,b.y,b.x+b.vx*step,b.y+b.vy*step)<25);
      if(drone){
        drone.guardTime=2;
        b.life=0;
        field('ascensionWave',drone,.25,28);
        continue;
      }
    }
    const hit=shotContact(b,step,player,core?.id==='nature'?natureDrones:null,convoy,bh);
    b.x+=b.vx*step;
    b.y+=b.vy*step;
    b.life-=dt;
    if(!hit)continue;
    b.life=0;
    if(hit!==bh){
      skillFx.push({type:'hostileImpact',x:b.x,y:b.y,life:.19,max:.19,radius:b.titan?26:16,
       attack:b.titan||b.attack,pale:b.pale});
    }
    if(hit===player){
      damagePlayer((b.damage??(12*(1+room*.02+(level-1)*.025)))*(challengeModifier?.enemyDamage||1),true,b.sourceId);
    }else if(hit===convoy){
      convoy.hp=Math.max(0,convoy.hp-5*(b.sirenPower??1));
      if(convoy.hp<=0){failDefense();return true;}
    }else if(hit!==bh){
      hit.hp=Math.max(0,hit.hp-(b.damage??10));
      burst(hit.x,hit.y,'#ff9d83',3);
    }
  }
  enemyShots=enemyShots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
}
