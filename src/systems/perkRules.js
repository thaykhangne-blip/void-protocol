// Core names are also used in older saves and the perk atlas.
const owners={
 EMBER:'ember',CORVUS:'corvus',FROST:'frost',FLASH:'flash',NATURE:'nature',PRISM:'elemental',
 CRIMSON:'vengeance',AURALIS:'remielle','PRISM FLIGHT':'remielle',AETHER:'nova'
};

export function perkOwner(title){
 const i=title.indexOf(':');
 return i<0?null:owners[title.slice(0,i)]??null;
}

// Instant rays do not use homing or projectile pierce. Twin beams already
// pierce every enemy, and have no projectile bounce or chain hit callback.
export function supportsPerk(id,title){
 const owner=perkOwner(title);
 if(owner&&id!==owner)return false;
 if(id==='corvus'&&['PIERCING PHOTONS','RICOCHET CIRCUIT','CHAIN LIGHTNING',
  'HP REPAIR','VOID SIPHON','REPAIR MATRIX','SECOND WIND'].includes(title))return false;
 if((id==='flash'||id==='nova')&&['PIERCING PHOTONS','HOMING GUIDANCE'].includes(title))return false;
 if(id==='nova'&&title==='RICOCHET CIRCUIT')return false;
 if(title==='CHAIN LIGHTNING'&&['elemental','flash','nova'].includes(id))return false;
 return true;
}

// Guarantee a mixed hand while both pools have stock. Randomize positions
// so none of the keyboard shortcuts is preferentially a rare/exclusive roll.
export function drawPerks(options,count=3,random=Math.random,owned=null){
 const pool=[...new Map(options.map(o=>[o.title,o])).values()];
 const exclusive=pool.filter(o=>perkOwner(o.title));
 const shared=pool.filter(o=>!perkOwner(o.title));
 const both=exclusive.length&&shared.length&&count>=2;
 const hand=[];
 function take(group){
  const item=group[Math.floor(random()*group.length)];
  pool.splice(pool.indexOf(item),1);
  hand.push(item);
 }
 if(both){
  // Keep one route to the next ability tier. The free slot still rolls rank-ups.
  const fresh=owned&&owned.size<11?exclusive.filter(p=>!owned.has(p.title)):[];
  take(fresh.length?fresh:exclusive);
  take(shared);
 }
 while(hand.length<count&&pool.length)take(pool);
 for(let i=hand.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [hand[i],hand[j]]=[hand[j],hand[i]];
 }
 return hand;
}

// Some legacy perks append their own build label, others leave it to the
// caller. Keep both kinds at one entry per acquisition, including in shops.
export function grantPerk(build,perk){
 const before=build.length;
 perk.action();
 if(build.length===before)build.push(perk.title);
}

export function perkStat(value,bonus,cap){
 return Math.max(value,Math.min(cap,value+bonus));
}

const cooldowns=['secondWindCd','siphonCd','batteryCd'];
const relicTimers=['blueCd','oathCd','lastSparkCd','fourfoldCd','tidalCd','refractionCd','recallCd','thornCd','morningCd','haloCd','backdraftCd','featherCd'];
export function tickPerkTimers(player,dt){
 const state=player.relicState;
 if(state)for(const key of relicTimers){
  if(state[key]>0)state[key]=Math.max(0,state[key]-dt);
 }
 if(player.killEnergyReserve<30)player.killEnergyReserve=Math.min(30,player.killEnergyReserve+dt*(6+(player.energyOnKill||0)*.5));
 for(const key of cooldowns){
  if(player[key]>0)player[key]=Math.max(0,player[key]-dt);
 }
}

export function secondWindHeal(p){
 if(!p.secondWind||p.secondWindCd>0||p.hp<=0||p.hp>p.maxHp*.3)return 0;
 p.secondWindCd=45;
 return Math.ceil(p.maxHp*.15);
}

export function survivalXP(level,elite){
 // Preserve opening progression without compounding XP per kill forever.
 return Math.round(10+Math.min(level,20)*.8)*(elite?2:1);
}

// An active E restores its saved speed on expiry. Keep permanent upgrades
// in both the base and active values, even when a perk is bought mid-skill.
export function boostAttackRate(p,factor){
 p.fireRate*=factor;
 if(p.frostBaseFireRate!=null)p.frostBaseFireRate*=factor;
 if(p.phaseFlowBaseRate!=null)p.phaseFlowBaseRate*=factor;
}

// Survival waves can die together in one hit. Bank a short burst of kill
// energy but limit sustained feedback from kills caused by the ultimate.
export function killEnergy(p){
 const amount=Math.min(Math.floor(p.killEnergyReserve??30),3+(p.energyOnKill||0));
 p.killEnergyReserve=Math.max(0,(p.killEnergyReserve??30)-amount);
 return amount;
}

// Once an orb enters magnet range it should catch a fast pilot, even when
// moving directly away. Limit the step so a slow frame cannot overshoot.
export function attractXP(orb,p,distance,dt){
 if(distance>p.magnet+orb.r&&!orb.attracted)return;
 orb.attracted=true;
 const step=Math.min(1,(Math.max(260,p.speed+100)+Math.max(0,p.magnet-distance)*2)*dt/(distance||1));
 orb.x+=(p.x-orb.x)*step;
 orb.y+=(p.y-orb.y)*step;
}
