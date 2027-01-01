// False Orders changes who a ship attacks, never who owns it. It still counts
// toward the objective. Turned ships can still damage one another.
function sirenActive(e){
  return e&&e.hp>0&&!e.inactive&&!e.husk&&!e.dead;
}
function sirenImmune(e){
  return e===blackHole||e.isMiniBoss||e.isFinalBoss||e.isBoss||e.titan||e.role==='boss'||e.role==='miniboss';
}
function sirenRanged(e){
  return e.role==='shooter'||e.role==='artillery';
}
function sirenSlots(){
  let count=0;
  for(const e of enemies)if(e.hp>0&&e.delusion>0&&!e.riftOrder)count++;
  return count;
}
function sirenPower(e,c){
  // Account for Rend separately. Never rewrite an enemy's base attack stat.
  e.sirenPower=1-(e.paranoiaStacks||0)*c.passive.reduction;
}
function tickSirenTarget(e,dt,c){
  if(e.delusion>0){
    e.delusion=Math.max(0,e.delusion-dt);
    if(!e.delusion){e.riftOrder=false;e.cd=Math.max(.4,e.cd||0);}
  }
  if(e.sirenLock>0)e.sirenLock=Math.max(0,e.sirenLock-dt);
  if(e.falseSignal>0||e.paranoia>0){
    if(e.falseSignal>0)e.falseSignal=Math.max(0,e.falseSignal-dt);
    if(e.paranoia>0){
      e.paranoia=Math.max(0,e.paranoia-dt);
      if(!e.paranoia)e.paranoiaStacks=0;
    }
    sirenPower(e,c);
  }
}

function deludeShip(e,duration,rift=false){
  if(!sirenActive(e)||sirenImmune(e))return;
  e.delusion=duration*((e.isElite||e.elite) ? .5 : 1);
  e.riftOrder=rift;
  e.turnCd=.12;
  // Cancel attacks already winding up and detach a latched Leech.
  e.telegraph=e.chargeWindup=e.chargeTime=e.chargeVx=e.chargeVy=0;
  if(e.attached){e.attached=false;e.sated=0;}
  if(e.id)for(const b of enemyShots)if(b.sourceId===e.id)b.life=0;
}

function sirenSignal(origin,target){
  skillFx.push({type:'companionSirenSignal',x:origin.x,y:origin.y,tx:target.x,ty:target.y,life:.36,max:.36});
}
function issueFalseOrders(c){
  const full=sirenSlots()>=c.basicAttack.maxTargets;
  let best=null,score=-Infinity;
  function consider(e){
    if(!sirenActive(e)||e.delusion>0)return;
    const immune=sirenImmune(e);
    if(full&&!immune)return;
    const d=dist(player,e);
    if(!immune&&d>c.stats.targetingRange+(e.r||0))return;
    // Expose an unmarked boss first. While the mark lasts, turn its escorts.
    const rank=immune?(e.falseSignal>0?-d:3000):1000+(sirenRanged(e)?600:0)+(e.isElite||e.elite?600:0)-d;
    if(rank>score){score=rank;best=e;}
  }
  for(const e of enemies)consider(e);
  consider(blackHole);
  if(!best)return false;
  if(sirenImmune(best)){
    best.falseSignal=c.basicAttack.duration;
    sirenPower(best,c);
  }else{
    // With no one left to attack, a new order would just stall the room.
    if(!sirenActive(blackHole)&&!enemies.some(e=>e!==best&&sirenActive(e)))return false;
    deludeShip(best,c.basicAttack.duration);
  }
  sirenSignal(companionWorldPosition(),best);
  sfx('companion_siren_signal');
  return true;
}

function sirenHit(target,damage,reflected=false){
  const c=getCompanion('siren');
  applyDamage(target,damage,reflected?c.color:'#ff81d9',false,reflected?'COMPANION RETURN SIGNAL':'COMPANION FALSE ORDERS');
  if(!sirenActive(target)||reflected)return;
  const passive=c.passive;
  target.paranoia=passive.duration;
  target.paranoiaStacks=Math.min(passive.maxStacks,(target.paranoiaStacks||0)+1);
  sirenPower(target,c);
  if(target.paranoiaStacks<passive.maxStacks||target.delusion>0||target.sirenLock>0||
     sirenImmune(target)||sirenSlots()>=c.basicAttack.maxTargets)return;
  target.sirenLock=passive.lockout;
  deludeShip(target,passive.conversion);
  sirenSignal(companionWorldPosition(),target);
}

// Turned fire has its own projectile list, so it cannot hit the pilot,
// drones or the convoy, even after the firing ship recovers or dies.
function sirenBolt(origin,target,damage,reflected=false){
  const angle=Math.atan2(target.y-origin.y,target.x-origin.x);
  companionCombatState.projectiles.push({x:origin.x,y:origin.y,target,angle,damage,reflected,life:3});
}
function advanceSirenBolts(dt,combat){
  for(const p of combat.projectiles){
    p.life-=dt;
    const t=p.target;
    if(!sirenActive(t)||p.life<=0){p.life=0;continue;}
    const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),step=dt*(p.reflected?480:330);
    p.angle=Math.atan2(dy,dx);
    if(d<=step+(t.r||0)+3){
      sirenHit(t,p.damage,p.reflected);
      p.life=0;
    }else{
      p.x+=dx*step/d;p.y+=dy*step/d;
    }
  }
  compactEffectsByLife(combat.projectiles);
}

function advanceDeludedShip(e,dt,moveFactor,fireStep){
  // Prefer unturned ships. If the whole pack is Deluded they fight each other.
  let target=null,score=Infinity;
  function consider(t){
    if(t===e||!sirenActive(t))return;
    const rank=dist(t,e)+(t.delusion>0?220:0);
    if(rank<score){score=rank;target=t;}
  }
  for(const t of enemies)consider(t);
  consider(blackHole);
  if(!target)return;
  const ranged=sirenRanged(e),reach=(e.r||0)+(target.r||0)+(ranged?260:6);
  const d=dist(e,target)||1;
  e.turnCd=Math.max(0,e.turnCd-fireStep);
  if(d>reach){
    if(e.rooted>0)return;
    const step=Math.min(d-reach,e.speed*moveFactor*dt)/d;
    e.x+=(target.x-e.x)*step;e.y+=(target.y-e.y)*step;
    return;
  }
  if(e.turnCd>0)return;
  e.turnCd=e.role==='artillery'?2.42:ranged?1.94:1.5;
  const damage=e.damage*(e.sirenPower??1)*getCompanion('siren').basicAttack.damageRatio;
  if(ranged)sirenBolt(e,target,damage*(e.role==='artillery'?1.15:1));
  else{
    skillFx.push({type:'companionSirenStrike',x:e.x,y:e.y,tx:target.x,ty:target.y,life:.2,max:.2});
    sirenHit(target,damage);
  }
}

function sirenExit(s){
  // Only search for a formation on a cast. Stay in view even on a small
  // arena where no point is 320 px away. Avoid depositing a pack on escorts.
  const pad=Math.min(65,W/5,H/5);
  const clamp=(v,max)=>Math.max(pad,Math.min(max-pad,v));
  let exit=null,best=-Infinity;
  function consider(x,y,pack){
    const p={x:clamp(x,W),y:clamp(y,H)};
    const d=dist(player,p);
    if(pack&&d<s.distance)return;
    let score=d;
    if(pack){
      score=1e5-d;
      for(const t of enemies)if(sirenActive(t)&&dist(t,p)<105)score+=1e4;
    }
    if(defenseShip&&dist(defenseShip,p)<165)score-=1e7;
    if(score>best){best=score;exit=p;}
  }
  for(const e of enemies)if(sirenActive(e)&&dist(e,player)>=s.distance)consider(e.x,e.y,true);
  for(const x of [pad,W-pad])for(const y of [pad,H-pad])consider(x,y,false);
  return exit;
}
function castSirenRift(c){
  const s=c.signature;
  let group,ships=0;
  for(const e of enemies){
    if(e.hp<=0||sirenImmune(e))continue;
    ships++;
    if(!sirenActive(e)||e.delusion>0||dist(player,e)>s.radius)continue;
    (group??=[]).push(e);
  }
  if(!group||group.length<s.trigger){
    if(ships)return false;
    // Only return ordinary incoming projectiles with a live source.
    // Jets, hazards, telegraphs and homing attacks never enter this list.
    let returned=0;
    for(const b of enemyShots){
      if(b.life<=0||b.homing||dist(b,player)>s.radius||
         (player.x-b.x)*b.vx+(player.y-b.y)*b.vy<=0)continue;
      const source=b.sourceId==='singularity'?blackHole:enemies.find(e=>e.id&&e.id===b.sourceId);
      if(!sirenActive(source)||!sirenImmune(source))continue;
      b.life=0;
      sirenBolt(b,source,b.damage??12,true);
      if(++returned===s.capacity)break;
    }
    if(!returned)return false;
  }else{
    // Protect the flanks first when more than eight ships surround Corvus.
    const swing=core.id==='corvus'&&skillFx.find(f=>f.type==='reapingArc'&&f.life>0);
    function priority(e){
      const angle=Math.atan2(e.y-player.y,e.x-player.x);
      const inReach=swing&&Math.cos(angle-swing.angle)>=Math.cos(swing.half);
      return dist(e,player)+(inReach?s.radius:0);
    }
    group.sort((a,b)=>priority(a)-priority(b));
    group.length=Math.min(s.capacity,group.length);
    const exit=sirenExit(s);
    skillFx.push({type:'companionSirenRift',...exit,phase:Math.PI,life:.65,max:.65});
    for(const [i,e] of group.entries()){
      const a=i*Math.PI*2/group.length,spread=group.length>5?42:28;
      const x=exit.x+Math.cos(a)*spread,y=exit.y+Math.sin(a)*spread;
      skillFx.push({type:'companionSirenTransit',x:e.x,y:e.y,tx:x,ty:y,
        hull:e.type,size:e.span??Math.round(e.r*3.1),
        originX:player.x,originY:player.y,destinationX:exit.x,destinationY:exit.y,life:.38,max:.38});
      e.x=x;e.y=y;
      deludeShip(e,s.duration,true);
      e.turnCd=.28;
    }
  }
  skillFx.push({type:'companionSirenRift',x:player.x,y:player.y,life:.65,max:.65});
  sfx('companion_siren_rift');
  return true;
}

function updateSiren(dt,c){
  const combat=companionCombatState;
  for(const e of enemies)tickSirenTarget(e,dt,c);
  if(blackHole)tickSirenTarget(blackHole,dt,c);
  advanceSirenBolts(dt,combat);
  // Resolve a group before a simultaneous basic can remove its third ship.
  combat.attackTimer-=dt;
  if(player.veilWindow>0)return;
  if(!combat.signatureCooldown&&castSirenRift(c)){
    combat.signatureCooldown=c.signature.cooldown;
    combat.signatureTimer=.65;
  }
  if(combat.attackTimer<=0)combat.attackTimer=issueFalseOrders(c)?c.stats.attackInterval:.15;
}
