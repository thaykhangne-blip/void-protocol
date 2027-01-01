// Combat events for exclusive perks. Counters live on the pilot so pausing
// and saving preserve progress. Secondary hits use tags, never fake shots.
function relicState(){
  return player.relicState??={};
}

function relicPulse(origin,radius,power,color,tag){
  ultFx.push({type:'shockwave',x:origin.x,y:origin.y,r:4,maxR:radius,life:.3,max:.3,color});
  burst(origin.x,origin.y,color,9);
  const damage=player.damage*power;
  for(const e of enemies){
    if(e.hp>0&&dist(origin,e)<=radius)applyDamage(e,damage,color,false,tag);
  }
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius){
    applyDamage(blackHole,damage,color,false,tag);
  }
}

function igniteFromRelic(e){
  e.burn=Math.max(e.burn||0,3);
  e.burnDps=Math.max(e.burnDps||0,8*(player.burnMult||1));
  burst(e.x,e.y,'#ff934a',5);
}

function burningFireball(e){
  if(!(e.burn>0))return;
  if(player.crownOfCinders&&e.lastHitWasCrit)e.burnStacks=Math.max(e.burnStacks||0,2);
  if(!player.kindledEngine)return;
  const state=relicState();
  state.embers=((state.embers||0)+1)%4;
  if(state.embers===0)relicPulse(e,72,.5*player.kindledEngine,'#ff9c65','KINDLED ENGINE');
}

function arrowChill(e){
  const state=relicState();
  let stacks=1;
  if(player.crystalResonance){
    state.arrows=((state.arrows||0)+1)%3;
    if(!state.arrows)stacks+=player.crystalResonance;
  }
  e.frostStacks=(e.frostStacks||0)+stacks;
  e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
  e.iced=true;
  if(e.frostStacks<5)return false;
  e.frostStacks=0;
  const fresh=!(e.frozen>0);
  e.frozen=Math.max(e.frozen||0,1.25);
  e.slow=Math.max(e.slow,1.25);
  if(fresh){
    if(player.rimePlating)state.rime=true;
    if(player.blueHour&&!(state.blueCd>0)){
      state.blueCd=1;
      addEnergy(2*player.blueHour);
    }
  }
  return true;
}

function freezeWard(){
  for(const e of enemies){
    if(e.hp<=0||dist(player,e)>120)continue;
    e.frozen=Math.max(e.frozen||0,2);
    e.slow=Math.max(e.slow||0,2);
    e.iced=true;
  }
  skillFx.push({type:'frostPulse',x:player.x,y:player.y,radius:120,life:.4,max:.4,color:'#98f3ff'});
}

function relicProtection(amount){
  const state=player.relicState;
  if(!state||amount<=0)return amount;
  if(core.id==='elemental'&&player.chromaticShell&&state.shell&&player.elementalEmpowerTimer>0){
    state.shell=false;
    burst(player.x,player.y,'#ff8bde',14);
    player.inv=Math.max(player.inv||0,.25);
    return 0;
  }
  if(core.id==='frost'&&player.rimePlating&&state.rime){
    state.rime=false;
    burst(player.x,player.y,'#adfaff',6);
    return amount*(1-.15*player.rimePlating);
  }
  if(core.id==='nature'&&player.pollenArmor&&state.pollen){
    state.pollen=false;
    burst(player.x,player.y,'#aaff8b',6);
    return amount*(1-.12*player.pollenArmor);
  }
  return amount;
}

function applyBladeBleed(e,stacks){
  e.bleedStacks=Math.min(3,(e.bleedStacks||0)+stacks);
  e.bleedDuration=3;
  e.bleedDps=Math.max(e.bleedDps||0,player.damage*.26);
  if(!(e.bleedTick>0))e.bleedTick=.5;
}

function tickBladeBleed(e,dt){
  e.bleedDuration=Math.max(0,e.bleedDuration-dt);
  const frenzy=player.vengeanceBloodFrenzy&&player.hp<player.maxHp*.5;
  e.bleedTick=(e.bleedTick??.5)-dt*(frenzy?2:1);
  if(e.bleedTick<=0){
    const damage=(e.bleedDps||0)*.5*Math.max(1,e.bleedStacks||1);
    if(damage>0&&e.hp>0){
      applyDamage(e,damage,'#ff304f',false,'BLEED');
      burst(e.x,e.y,'#ff304f',10);
      burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);
    }
    e.bleedTick+=.5;
  }
  if(!e.bleedDuration){e.bleedStacks=0;e.bleedDps=0;}
}

function crimsonBladeHit(e){
  applyBladeBleed(e,player.redlineInstinct&&player.hp<player.maxHp*.5?2:1);
  if(player.ironOath&&e.bleedStacks===3&&!(relicState().oathCd>0)){
    relicState().oathCd=1;
    grantCombatShield(3*player.ironOath);
    burst(player.x,player.y,'#ff8391',4);
  }
}

function onRelicKill(e){
  if(core.id==='ember'&&player.ignitionCascade&&e.burn>0){
    const state=relicState();
    state.ignitions=((state.ignitions||0)+1)%3;
    if(!state.ignitions){
      const targets=enemies.filter(t=>t!==e&&t.hp>0&&dist(t,e)<=140);
      targets.sort((a,b)=>dist(a,e)-dist(b,e));
      for(const t of targets.slice(0,3))igniteFromRelic(t);
    }
  }
  if(core.id==='frost'&&e.frozen>0){
    if(player.frostGlacierHeart)player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-2);
    if(player.shardstorm)relicPulse(e,90,1.1,'#b9fbff','SHARDSTORM');
  }
  if(core.id==='vengeance'&&player.bloodMoon&&e.bleedDuration>0){
    for(const t of enemies){
      if(t===e||t.hp<=0||dist(e,t)>90)continue;
      applyBladeBleed(t,2);
      burst(t.x,t.y,'#ff526b',4);
    }
  }
}

function onRelicDash(x,y){
  if(core.id==='nature'&&player.natureCanopy){
    for(const d of natureDrones){
      if(d.hp<=0||d.hp>=d.maxHp)continue;
      d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.2);
      burst(d.x,d.y,'#96ffe2',6);
    }
  }else if(core.id==='flash'&&player.liveWire){
    const t=nearestRelicTarget(player,170);
    if(!t)return;
    addLightningArc(player,t,'shock');
    applyDamage(t,player.damage*1.2,'#fff399',false,'LIVE WIRE');
    if(t!==blackHole)t.stunned=Math.max(t.stunned||0,.6);
  }else if(core.id==='frost'&&player.winterPulse){
    relicPulse(player,90,.6*player.winterPulse,'#91eaff','WINTER PULSE');
    for(const e of enemies){
      if(e.hp<=0||dist(player,e)>90)continue;
      if(e.slow>0)e.frozen=Math.max(e.frozen||0,1);
      e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
      e.iced=true;
    }
  }else if((core.id==='ember'&&player.scorchingWake)||(core.id==='vengeance'&&player.vengeanceCrimsonMomentum)){
    for(const e of enemies){
      if(e.hp<=0||pointSegmentDistance(e.x,e.y,x,y,player.x,player.y)>player.r+e.r)continue;
      if(core.id==='ember'){
        igniteFromRelic(e);
        applyDamage(e,player.damage*.65*player.scorchingWake,'#ff9245',false,'SCORCHING WAKE');
      }else if(e.bleedDuration>0){
        applyDamage(e,player.damage*1.2,'#ff536e',false,'CRIMSON MOMENTUM');
        grantCombatShield(5);
      }
    }
  }
}

function nearestRelicTarget(origin,range){
  let next=null;
  for(const e of enemies){
    if(e===origin||e.hp<=0||e.inactive||e.delusion>0)continue;
    const distance=dist(origin,e);
    if(distance<=range){next=e;range=distance;}
  }
  if(blackHole&&blackHole!==origin&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,origin)<=range)next=blackHole;
  return next;
}

function echoLumox(origin){
  const target=nearestRelicTarget(origin,220)||origin;
  if(target.hp<=0)return;
  burst(target.x,target.y,'#ffb5e2',6);
  applyDamage(target,player.damage*.35*player.coreResonance,'#ffc3eb',false,'LUMOX ECHO');
}

// Build labels are shared by level-ups, stations, field markets and saves.
// A rank-up improves the original perk but never counts as a second perk.
function equippedExclusives(){
  const names=new Set();
  for(const label of build){
    const key=normalizeRelicLabel(label);
    if(PERK_MAX_RANK[key]&&perkOwner(key)===core.id)names.add(key);
  }
  return names;
}

function dashEffect(id,target,radius,boost=false,origin=null){
  const life=boost ? .46 : .34;
  skillFx.push({
    type:'dashEffect',
    id,
    x:target.x,
    y:target.y,
    life,
    max:life,
    radius,
    boost,
    color:dashForms[id]?.color||'#ffdf92',
    dx:origin?origin.x-target.x:0,
    dy:origin?origin.y-target.y:0
  });
}

function interceptShots(x,y){
  let count=0;
  for(const shot of enemyShots){
    if(shot.life<=0||pointSegmentDistance(shot.x,shot.y,x,y,player.x,player.y)>shot.r+player.r)continue;
    shot.life=0;
    if(++count<=4)dashEffect('guard',shot,19);
  }
  if(count){
    addEnergy(4);
    sfx('intercept');
  }
}

function castDashForm(){
  const owned=equippedExclusives(),id=core.id,form=dashForms[id];
  if(!form||!owned.size)return;
  const boost=owned.size>=3;
  const pool=enemies.filter(e=>e.hp>0&&!e.inactive);
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0)pool.push(blackHole);
  const near=pool.filter(e=>dist(e,player)<=form.radius).sort((a,b)=>dist(player,a)-dist(player,b));
  const strike=(e,power)=>applyDamage(e,player.damage*power,form.color,false,form.name);
  const link=e=>dashEffect(id,e,22,boost,player);
  dashEffect(id,player,Math.min(form.radius,76),boost);
  switch(id){
  case 'ember':
  for(const e of near.slice(0,3)){
    if(e.hp<=0)continue;
    const lit=e.burn>0;
    igniteFromRelic(e);
    link(e);
    if(boost&&lit)relicPulse(e,60,.55,form.color,'FIREBRAND');
  }
  break;
  case 'frost':
  for(const e of near){
    const chilled=e.slow>0||e.frostStacks>0||e.frozen>0;
    e.slow=Math.max(e.slow||0,1.6);
    e.iced=true;
    e.frostStacks=(e.frostStacks||0)+2;
    if(e.frostStacks>=5||(boost&&chilled)){
      e.frozen=Math.max(e.frozen||0,1.2);
      e.frostStacks=0;
      if(boost&&player.rimePlating)relicState().rime=true;
    }
  }
  break;
  case 'flash':{
    let from=player;
    for(let i=0;i<(boost?4:2);i++){
      const next=pool.filter(e=>e.hp>0&&dist(e,from)<=form.radius).sort((a,b)=>dist(from,a)-dist(from,b))[0];
      if(!next)break;
      pool.splice(pool.indexOf(next),1);
      addLightningArc(from,next,'shock');
      strike(next,.65);
      if(boost&&next!==blackHole)next.stunned=Math.max(next.stunned||0,.5);
      from=next;
    }
    break;
  }
  case 'nature':
  for(const e of near.slice(0,2)){
    e.vineBound=Math.max(e.vineBound||0,2);
    link(e);
    if(boost){
      if(e!==blackHole)e.rooted=Math.max(e.rooted||0,2);
      for(const d of natureDrones)if(d.hp>0)d.hp=Math.min(d.maxHp,d.hp+.1*d.maxHp);
    }
  }
  break;
  case 'elemental':{
    const target=near[0];
    if(!target)break;
    // Prefer missing marks, then refresh the oldest. Don't fire a duplicate
    // when all four elements are already active.
    const time=spec=>target.elementalEffects?.[spec.name]||0;
    const order=[...ELEMENTAL_CORE_ELEMENTS].sort((a,b)=>time(a)-time(b));
    link(target);
    for(const spec of order.slice(0,boost?2:1)){
      applyElementalStrike(target,spec.name,player.damage*.6,false,'SPLIT SPECTRUM');
    }
    break;
  }
  case 'vengeance':{
    let bleeding=0;
    for(const e of near){
      if(e.bleedDuration>0)bleeding++;
      applyBladeBleed(e,1);
      strike(e,.5);
    }
    if(boost&&bleeding)grantVengeanceShield(4*Math.min(3,bleeding));
    break;
  }
  case 'remielle':
  if(player.auralisTailwind)player.skillCooldown=Math.max(0,player.skillCooldown-1);
  for(const e of near.slice(0,boost?3:2)){
    if(e.hp<=0)continue;
    link(e);
    applyLumineBuildup(e,boost?2:1);
  }
  break;
  case 'nova':
  for(const e of near){
    if(e!==blackHole&&!e.isBoss&&!e.isMiniBoss&&!e.telegraph&&!e.chargeTime&&!e.chargeWindup&&!e.rooted&&!e.frozen&&!e.vineBound&&roomType!=='lockdown'){
      const distance=dist(e,player);
      const pull=Math.min(36,Math.max(0,distance-player.r-e.r-15))/Math.max(1,distance);
      e.x+=(player.x-e.x)*pull;
      e.y+=(player.y-e.y)*pull;
    }
    if(boost&&e!==blackHole)e.slow=Math.max(e.slow||0,1.5);
    applyRend(e,boost?2:1);
  }
  break;
  }
}
