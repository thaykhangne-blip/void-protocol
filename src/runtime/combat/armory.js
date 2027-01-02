function weaponInterval(seconds){
  const r=player.voidWeaponRefinementLevel||0;
  return seconds*(r>=4?.8:r>=2?.9:1);
}
function weaponPower(){
  const r=player.voidWeaponRefinementLevel||0;
  return r===5?1.25:r>=3?1.12:1;
}

function generalHitBonus(t,crit){
  switch(player.voidWeaponPassive){
    case 'general-parallax-crown':return crit&&t.hp>t.maxHp*.75?1.18:1;
    case 'general-fractured-crown':return crit&&t.hp<t.maxHp*.40?1.25:1;
    case 'general-eclipse-regulator':return energy>=100?1.15:1;
    case 'general-singularity-compass':return t===blackHole||t.isBoss||t.isMiniBoss||t.isFinalBoss?1.12:1;
    case 'general-starfall-mandrel':return dist(player,t)>260?1.16:1;
    case 'general-axiom-engine':return player.axiomTime>0?1.18:1;
    default:return 1;
  }
}

function stackForge(t,tag,shot){
  if(!((shot&&!shot.iceShard&&!shot.natureDroneShot&&!shot.elementalSummon&&(!tag||tag.startsWith('ELEMENTAL AUTO')))||
    tag==='LIGHTNING'||tag==='VINE STRIKE'||tag==='REAPING CRESCENT'||tag==='CRIMSON REAVER'||tag==='AETHER TWIN BEAM'))return;
  t.forgeHits=(t.forgeHits||0)+1;
  if(t.forgeHits>=4){
    t.forgeHits=0;
    field('forgeCharge',t,weaponInterval(.6),25,{target:t,color:'#ffdb89'});
  }
}

function excessHealing(amount){
  if(player.voidWeaponPassive==='general-eternal-keystone'&&amount>0){
    player.keystone=Math.min(player.maxHp*.2,(player.keystone||0)+amount*weaponPower());
  }
}

function heatPriority(target){
  let hottest=target;
  liveTargets(player,CORE_TARGET_RANGE,t=>{
    if(dist(t,player)<=CORE_TARGET_RANGE&&(t.heat||0)>(hottest.heat||0))hottest=t;
  });
  return hottest;
}

function weaponMissileHit(m,target){
  if(m.lightFeather&&player.refundHits>0&&player.voidWeaponPassive==='last-light-first-dawn'){
    if(--player.refundHits===0){
      player.voidflares=Math.min(player.maxVoidflares||3,(player.voidflares||0)+1);
      burst(player.x,player.y,'#fff4c9',8);
    }
  }
  if(m.voidWeaponSeed&&m.voidWeaponSeedSplash){
    const existing=skillFx.filter(f=>f.type==='thornTurret'&&!f.garden&&f.life>0);
    if(existing.length>=2)existing[0].life=0;
    field('thornTurret',target,4,12);
  }
}

// Exclusive source buckets. Record actual HP and shield loss only, including
// damage that bypasses the ordinary hit path (Burn and Flash links).
function trackDamage(value,tag,shot){
  if(!(value>0)||!Number.isFinite(value))return;
  const totals=player.runDamage??={};
  let key='Basic';
  if(tag.startsWith('COMPANION '))key='Companion';
  else if(shot?.natureDroneShot||shot?.elementalSummon||/MINI-CORE|WILD GARDEN|WORLDTREE|SPECTRAL BLADE/.test(tag))key='Summons';
  else if(shot?.omega||shot?.fromVoidWeapon||/EXECUTION SCYTHE|SHADOW CRESCENT|BARRAGE|EVENTIDE ARRAY|PREDATORY BLOOM|DAWN FEATHER|PRISMATIC DETONATION|GLACIAL SHATTER|RETURN BOLT|STILLPOINT SPEAR|SEED TURRET|OVERLOAD CIRCUIT|FORGE BLAST|KEYSTONE|OMEGA ECHO/.test(tag))key='Weapon';
  else if(/BURN|BLEED|ERUPTION|FRACTURE|REACTION|SUPERCONDUCT|THERMAL SHOCK|WILDFIRE|OVERGROWTH|^CATACLYSM|INSTABILITY|LUMOX|SUPERNOVA|SCORCHED GROUND/.test(tag)||shot?.iceShard)key='Reactions';
  else if(tag&&!/^(REAPING CRESCENT|PHANTOM SCYTHE|LIGHTNING|CHAIN LIGHTNING|SIDE ARC|VINE STRIKE|TWIN VINE|CRIMSON REAVER|AETHER TWIN BEAM|ELEMENTAL AUTO ATTACK|ELEMENTAL SPLASH)/.test(tag))key='Abilities';
  totals[key]=(totals[key]||0)+value;
}
