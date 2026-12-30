// Stop immediately if a projectile destroys the convoy.
function updateHostileShots(dt,bh){
  const convoy=(roomType==='defense'||roomType==='escort')?defenseShip:null;
  for(const b of enemyShots){
    if(b.life<=0)continue;
    const step=Math.min(dt,b.life);
    const hit=shotContact(b,step,player,core?.id==='nature'?natureDrones:null,convoy,bh);
    b.x+=b.vx*step;
    b.y+=b.vy*step;
    b.life-=dt;
    if(!hit)continue;
    b.life=0;
    if(hit===player){
      damagePlayer((b.damage??(12*(1+room*.02+(level-1)*.025)))*(challengeModifier?.enemyDamage||1));
    }else if(hit===convoy){
      convoy.hp=Math.max(0,convoy.hp-5);
      if(convoy.hp<=0){failDefense();return true;}
    }else if(hit!==bh){
      hit.hp=Math.max(0,hit.hp-(b.damage??10));
      burst(hit.x,hit.y,'#ff9d83',3);
    }
  }
  enemyShots=enemyShots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
}
