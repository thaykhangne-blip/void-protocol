function flashDash(x,y){
  const conductors=skillFx.filter(f=>f.type==='conductor'&&f.life>0);
  const previous=conductors.at(-1),limit=player.path==='Thunderlord'&&player.ascension>=15?3:1;
  if(previous&&player.path==='Stormrunner'&&player.ascension>=15){
    addLightningArc(previous,player);
    areaStrike(previous,105,1.4,'REDIRECT');
  }
  while(conductors.length>=limit)conductors.shift().life=0;
  field('conductor',{x,y},6,20,{charges:2});
  if(player.ascension>=20&&player.flashFieldTimer>0){
    addLightningArc({x:player.x,y:player.y-185},player);
    areaStrike(player,145,3.2,'THUNDERFIELD DASH');
  }
}

function dischargeBolt(target){
  if(player.charge>=100){
    player.charge=0;
    if(player.path==='Stormrunner')dashCooldown=Math.max(0,dashCooldown-1);
    areaStrike(target,82,.95,'DISCHARGE');
  }
}

// Visit each live node once per bolt, even when Thunderlord hits two enemies.
function relayBolt(target,{from=target,hit=new Set([target]),onJump=to=>hit.add(to),nodes=skillFx}={}){
  for(const fx of nodes){
    if(fx.type!=='conductor'||fx.life<=0||fx.used||fx.charges===0)continue;
    for(let i=0;i<(player.path==='Thunderlord'?2:1);i++){
      const origin=i===0?fx:from;
      const to=getPriorityTarget(origin,290,[...hit])||(i===0&&target.hp>0?target:null);
      if(!to)break;
      if(i===0){
        addLightningArc(from,fx);
        // Live Current and conductors in older checkpoints have one use.
        if(fx.charges!=null)fx.charges--;
        fx.used=!fx.charges;
      }
      addLightningArc(origin,to);
      applyDamage(to,player.damage*(player.path==='Thunderlord'?1.45:.95),core.color,false,'RELAY');
      onJump(to);
      from=to;
    }
    if(player.voidWeaponPassive==='thunderclap-protocol'&&target.hp>0){
      addLightningArc(fx,target);
      applyDamage(target,player.damage*weaponPower(),core.color,false,'RETURN BOLT');
    }
  }
  return from;
}

function ascendedUltimate(){
  if(player.voidWeaponPassive==='general-paradox-battery')energy=Math.min(100,energy+12);
  if(player.voidWeaponPassive==='last-light-first-dawn')player.refundHits=4;
  if(!(player.ascension>=5))return;
  const final=player.ascension>=20;
  if(core.id==='vengeance'){
    const debt=player.debt||0;
    player.debt=0;
    if(debt)areaStrike(player,300,debt*.035,'BLOOD DEBT');
    if(final)field('bloodHost',player,8,64,{count:1+Math.floor(debt/20)});
  }
  if(!final)return;
  if(core.id==='ember')field('movingSun',player,6,155);
  if(core.id==='elemental')field('prismChorus',player,3,125);
  if(core.id==='remielle'&&player.voidflares>=4){
    player.finaleSet=(player.finaleSet||0)+1;
    field('dawnFinale',player,3.28,155,{setId:player.finaleSet});
  }
}

function recastField(ultimate){
  if(ultimate&&core.id==='frost'&&player.ascension>=5&&player.frostStormTimer>0)return 'SHATTER';
  if(core.id!=='nova')return '';
  const type=ultimate?'aetherBlackSun':'aetherStasis';
  return skillFx.some(f=>f.type===type&&f.life>0&&(ultimate||f.phase==='stasis'))?
    (ultimate?'COLLAPSE':'LAUNCH'):'';
}

function recastAbility(ultimate){
  if(!recastField(ultimate))return false;
  // Cross the normal expiry boundary on the next simulation step. All damage,
  // cleanup, sound and end-of-cast hooks then run exactly once.
  if(core.id==='frost')player.frostStormTimer=.00001;
  else if(ultimate)skillFx.find(f=>f.type==='aetherBlackSun'&&f.life>0).life=.00001;
  else{
    const f=skillFx.find(f=>f.type==='aetherStasis'&&f.phase==='stasis'&&f.life>0);
    f.life=f.max-5-f.stasisBonus;
    player.skillActive=Math.min(player.skillActive,f.life);
  }
  return true;
}

function consumeWells(fx){
  for(const well of skillFx){
    if(well.type!=='aetherWell'||well.life<=0||dist(fx,well)>fx.radius)continue;
    well.life=0;
    gainMass();
    fx.collapseDamage=Math.min(player.damage*7,fx.collapseDamage+.65*well.collapseDamage);
    burst(well.x,well.y,'#fff1a0',5);
  }
}

function collapseWake(fx){
  if(player.path==='Oblivion'&&player.ascension>=15)
    field('implosion',fx,.38,Math.min(220,fx.radius),{color:'#fff3ae'});
  if(fx.type==='aetherBlackSun'&&player.ascension>=20)field('horizon',fx,4,190,{color:'#fff1a1'});
}

function tickAscendedFields(dt){
  for(const key of ['paradoxTimer','reprisalTime','axiomTime','spindleTime','crystalSync']){
    if(player[key]>0)player[key]=Math.max(0,player[key]-dt);
  }
  if(core.id==='elemental'||core.id==='nova'||player.path==='Supernova'){
    for(const t of enemies)tickReaction(t,dt);
    if(blackHole&&!blackHole.inactive)tickReaction(blackHole,dt);
  }
  if(core.id==='nature'&&player.ascension>=20&&player.natureUltBuffTimer>0){
    player.vineTick=(player.vineTick||0)-dt;
    if(player.vineTick<=0){
      player.vineTick=.45;
      liveTargets(player,125,t=>{
        if(natureDrones.some(d=>pointSegmentDistance(t.x,t.y,d.x,d.y,player.x,player.y)<(t.r||8)+15))
          applyDamage(t,player.damage*.65,'#96ffb1',false,'WORLDTREE');
      });
    }
  }
}

function tickReaction(t,dt){
  if(t.reignite>0){
    const before=t.reignite;
    t.reignite-=dt;
    if(t.hp>0&&((before>.5&&t.reignite<=.5)||t.reignite<=0))areaStrike(t,46,.72,'SUPERNOVA');
  }
  if(t.ruptureCd>0)t.ruptureCd-=dt;
  if(t.detonationCd>0)t.detonationCd-=dt;
  if(t.reactionCd>0)t.reactionCd-=dt;
  if(t.cataclysmCd>0)t.cataclysmCd-=dt;
  if(t.exposed>0)t.exposed-=dt;
}

// Uses the shared room-local effect list so fields follow camera shifts,
// freeze in menus and expire on room changes.
function advanceField(f,dt,previousLife){
  if(f.corvus)return stepCorvusField(f,dt,previousLife);
  const ends=previousLife>0&&f.life<=0;
  switch(f.type){
    case 'afterburn':
    case 'eclipse':
    case 'thunderhead':
      stepCastField(f,dt,ends);
      break;
    case 'movingSun':
    case 'emberGround': {
      const sun=f.type==='movingSun';
      if(sun){f.x=player.x;f.y=player.y;}
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=.5;
      liveTargets(f,f.radius,t=>{
        ignite(t);
        if(sun)heatHit(t,2);
        if(t.hp>0)applyDamage(t,player.damage*(sun?.58:.25),'#ff9c65',false,sun?'SOLAR AURA':'SCORCHED GROUND');
      });
      break;
    }
    case 'iceSpear':{
      if(f.life>.43)break;
      const t=f.target?.hp>0?f.target:getPriorityTarget(f,310);
      if(!t){f.life=0;break;}
      const d=dist(t,f)||1,step=Math.min(1,dt*850/d);
      f.x+=(t.x-f.x)*step;f.y+=(t.y-f.y)*step;
      if(step===1||d<=t.r+5){
        f.life=0;
        applyDamage(t,player.damage*weaponPower(),'#dbfaff',false,'STILLPOINT SPEAR');
      }
      break;
    }
    case 'bloodHost':{
      f.x=player.x;f.y=player.y;
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=1;
      const targets=[];
      for(let i=0;i<f.count;i++){
        const t=getPriorityTarget(player,440,targets)||targets.find(e=>e.hp>0);
        if(!t)break;
        targets.push(t);
        const a=f.life*2+i*2*Math.PI/f.count;
        field('bladeSlash',{x:f.x+64*Math.cos(a),y:f.y+64*Math.sin(a)},.22,10,{tx:t.x,ty:t.y});
        applyDamage(t,player.damage*(f.moon?.85:.62),'#ff526e',false,'SPECTRAL BLADE');
      }
      break;
    }
    case 'thornTurret':{
      if((f.tick-=dt)>0||f.life<=0)break;
      f.tick+=f.garden?.85:weaponInterval(.9);
      const t=getPriorityTarget(f,290);
      if(t){
        field('natureVine',f,.2,9,{tx:t.x,ty:t.y});
        applyDamage(t,player.damage*(f.garden?.5:.26*weaponPower())*(1+.16*(player.natureDpsDamageUpgrade||0)),'#98ff8c',false,f.garden?'WILD GARDEN':'SEED TURRET');
      }
      break;
    }
    case 'prismChorus':
    case 'dawnFinale':{
      if(!ends)break;
      const prism=f.type==='prismChorus',t=getPriorityTarget(player,600);
      const sources=prism?elementalSummons.filter(s=>s.lifeTimer>0):featherTraps.filter(s=>s.finaleSet===f.setId&&s.life>0);
      if(!t||!sources.length)break;
      for(const s of sources){
        field('lightLance',s,.38,12,{tx:t.x,ty:t.y,color:core.color});
        if(!prism){s.life=0;s.hit=true;}
      }
      areaStrike(t,f.radius,prism?2+1.3*sources.length:6.5,prism?'FOURFOLD FINALE':'DAWN FINALE');
      break;
    }
    case 'forgeCharge':
      if(f.target?.hp>0){f.x=f.target.x;f.y=f.target.y;}
      if(ends)areaStrike(f,89,1.8*weaponPower(),'FORGE BLAST','#ffd795');
      break;
    case 'implosion':
      if(ends)areaStrike(f,f.radius,1.25,'IMPLOSION','#fff3ae');
      break;
  }
}
