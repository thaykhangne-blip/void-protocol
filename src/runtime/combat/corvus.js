// Timers advance on the simulation clock. Delayed attacks are ordinary
// checkpoint fields, with target references restored by the room loader.
function crowCap(){return player.path==='Raven Matriarch'?7:5;}
function scytheReach(){return core.range*(player.sovereign>0?1.4:1);}
// Nevermore extends the blade outward without moving its inner edge.
function scytheEdge(){return core.range*.8;}
function corvusField(type,origin,life,radius,options={}){
  return field(type,origin,life,radius,{corvus:true,...options});
}
function scytheHit(t,power,tag,crit=false,hit=applyDamage){
  if(!(t?.hp>0)||t.inactive)return 0;
  const available=t.hp+Math.max(0,t.shieldHp||0);
  const dealt=hit(t,player.damage*power*(1+(player.scytheBonus||0)),core.color,crit,tag);
  return Math.min(available,dealt||0);
}
function gainCrow(count=1){
  if(player.sovereign>0){
    diveCrows([nearestTarget(CORE_TARGET_RANGE)],count,1);
    return;
  }
  player.crows=Math.min(crowCap(),player.crows+count);
}
function rememberWound(amount){
  // Store the fraction at hit time so later hull upgrades and healing
  // cannot change the value of an earlier wound.
  const progress=player.grudge+amount*20/player.maxHp;
  const whole=Math.floor(progress+1e-9);
  player.grudge=Math.max(0,progress-whole);
  if(whole)gainCrow(whole);
}
function brandTarget(t){
  t.ravenBrandStacks=Math.min(3,ravenBrandStacks(t)+1);
  t.ravenBrandTime=6;
}
function tickRavenBrand(t,dt){
  if(!(t.ravenBrandTime>0))return;
  if(t.ravenBrandTime>dt+1e-9)t.ravenBrandTime-=dt;
  else t.ravenBrandTime=t.ravenBrandStacks=0;
}

// Prioritize Brand count, then aim and proximity. Retribution cycles
// through marked targets. Nevermore fans out to unmarked hulls as well.
function crowTargets(preferred,includeUnmarked=false){
  const targets=[];
  function consider(t){
    if(!t||t.inactive||t.delusion>0||t.dead||!(t.hp>0)||!withinCoreRange(player,t))return;
    if(includeUnmarked||ravenBrandStacks(t))targets.push(t);
  }
  for(const t of enemies)if(t!==blackHole)consider(t);
  consider(blackHole);
  if(targets.length){
    return targets.sort((a,b)=>ravenBrandStacks(b)-ravenBrandStacks(a)||
      Number(b===preferred)-Number(a===preferred)||dist(player,a)-dist(player,b));
  }
  if(includeUnmarked)return [];
  const fallback=preferred?.hp>0&&!preferred.inactive&&!(preferred.delusion>0)&&!preferred.dead&&withinCoreRange(player,preferred)?
    preferred:nearestTarget(CORE_TARGET_RANGE);
  return fallback&&!fallback.dead?[fallback]:[];
}

function diveCrows(targets,count,power,source='single',wave=0){
  if(!targets[0])return;
  for(let i=0;i<count;i++){
    const a=player.orbitTime*2+i*2*Math.PI/count;
    const start={x:player.x+Math.cos(a)*56,y:player.y+Math.sin(a)*48};
    const target=targets[i%targets.length];
    // A wave that kills every target on cast still lands at their last
    // positions. Keep coordinates separate from checkpoint target links.
    const landing=wave?{tx:target.x,ty:target.y}:null;
    corvusField('crowDive',start,.25+.024*i,16,{target,power,side:i%2?1:-1,...landing,wave,
      flockIndex:source==='single'?null:i});
  }
}

function retributionRadius(stacks){
  return (player.paleMoon?152:112)+16*stacks;
}
function queueRetribution(target,wave=0){
  const stacks=ravenBrandStacks(target);
  corvusField('retribution',target,.44,retributionRadius(stacks),{target,wave,stacks});
}
function retribution(target,count){
  const flock=crowTargets(target);
  if(flock.length){
    diveCrows(flock,count,.6,'retribution');
    queueRetribution(flock[0]);
  }
  if(player.mourningBell)addEnergy(12);
  notify('RETRIBUTION');
}

// Every branded target struck by the opening burst or a wave impact
// calls down one finisher. The wave itself supplies the crows.
function triggerRoyalStrike(target,wave){
  if(!ravenBrandStacks(target)||target.royalStrike===wave)return;
  target.royalStrike=wave;
  queueRetribution(target,wave);
  if(player.mourningBell&&player.bellWave!==wave){
    player.bellWave=wave;
    addEnergy(12);
  }
}

function landCrow(f){
  const t=f.target;
  if(!t&&f.tx===undefined)return;
  const center=t||{x:f.tx,y:f.ty};
  const stacks=f.flockIndex!=null?ravenBrandStacks(t):0;
  const radius=52+8*stacks;
  if(f.wave)liveTargets(center,radius,e=>triggerRoyalStrike(e,f.wave));
  if(t){
    const bonus=player.blackRain&&t.hp<t.maxHp*.5?.35:0;
    applyDamage(t,player.damage*(f.power+bonus+.10*stacks),core.color,false,'VIPER STRIKE');
  }
  const matriarch=player.path==='Raven Matriarch'&&player.ascension>=15 ? .30 : 0;
  // Only the Matriarch bonus also hits the central target.
  const splash=matriarch+(f.wave ? .30 : 0)+.05*stacks;
  if(splash)areaStrike(center,radius,matriarch,'SHADOW BURST',core.color,splash);
}

// Multiple branded hulls can overlap. Each victim takes one slash and,
// with Funeral Eclipse, one execution from the same cast.
function hitRetributionArea(f,execution=false){
  const key=execution?'executionWave':'slashWave';
  const power=(player.paleMoon?3:2.2)+.20*(f.stacks||0);
  liveTargets(f,f.radius,t=>{
    // A branded anchor gets its own stack-scaled slash, even when a
    // weaker neighbor's overlapping slash resolves earlier in the frame.
    if(f.wave&&!execution&&t.royalStrike===f.wave&&t!==f.target)return;
    if(f.wave&&t[key]===f.wave)return;
    if(f.wave)t[key]=f.wave;
    if(execution)scytheHit(t,t.hp<t.maxHp*.25?3.6:1.8,'EXECUTION SCYTHE');
    else scytheHit(t,power,'RETRIBUTION');
  });
}

function castRavenVeil(){
  const owned=equippedExclusives().size;
  player.skillActive=owned>=4?1.8:1.2;
  player.veilWindow=.5;
  player.reversal=owned>=7;
  player.counterFlash=0;
  // The training arena never deals hull damage. Simulate an incoming
  // strike so the counter can be practised without leaving Flight School.
  if(drill)perfectCounter();
}
function perfectCounter(sourceId){
  player.veilWindow=0;
  player.counterFlash=.36;
  player.reapCooldown=0;
  player.siphonTime=5;
  recoverCorvus(player.maxHp*.02);
  gainCrow(player.reversal?3:2);
  if(player.nightWatch)player.skillCooldown=Math.max(0,player.skillCooldown-1.5);
  const radius=scytheReach(),power=player.reversal?4:2;
  liveTargets(player,radius,t=>scytheHit(t,power,'PERFECT COUNTER'));
  const cut=corvusField('counterCut',player,.3,radius);
  // A ranged counter follows the shooter alone. The local sweep already
  // covers any hull touching it, including a large boss at the boundary.
  if(sourceId){
    const shooter=sourceId==='singularity'?blackHole:enemies.find(e=>e.id===sourceId);
    const distance=shooter?dist(player,shooter):Infinity;
    if(shooter&&!shooter.inactive&&distance<=CORE_TARGET_RANGE){
      // Keep the counter aligned with the incoming shot after contact.
      cut.angle=Math.atan2(shooter.y-player.y,shooter.x-player.x);
      cut.distance=distance;
      if(shooter.hp>0&&distance>radius+(shooter.r||0)){
        scytheHit(shooter,power,'PERFECT COUNTER');
        corvusField('hunterCut',shooter,.25,56,{side:shooter.x<player.x?-1:1});
      }
    }
  }
  sfx('guard_break');
  notify('PERFECT COUNTER');
  updateUI();
}
function corvusDash(x,y){
  const count=equippedExclusives().size;
  if(player.afterflight&&player.sovereign>0)gainCrow();
  if(!count)return;
  // The rift is the only dash visual. This field tracks path hits only.
  const f=corvusField('featherstep',{x,y},1.2,14,{tx:player.x,ty:player.y,serial:++player.corvusSerial});
  let crossed=false;
  liveTargets(player,116,t=>{
    if(pointSegmentDistance(t.x,t.y,x,y,f.tx,f.ty)<=player.r+(t.r||0))crossed=true;
  });
  if(count>=3&&crossed)gainCrow();
}

function corvusLifestealRate(){
  return .01+(player.carrionCall ? .0025 : 0)+(player.blackRain ? .0025 : 0);
}

function corvusHealingMultiplier(){
  const vigil=player.vigil&&player.hp<player.maxHp*.5;
  return 1.2+(vigil ? .1 : 0)+(player.mourningBell ? .1 : 0);
}

// Apply bonuses after the base caps so Gentle Light also helps on a
// saturated hit. Only credit Solace for extra HP actually restored.
function recoverCorvus(amount,quiet=false){
  if(!(amount>0)||!(player.hp>0))return;
  const base=amount*corvusHealingMultiplier();
  const light=companionHealingMultiplier();
  const restored=applyHullRecovery(base*light,quiet);
  if(light>1&&restored>base)recordCombatMetric('companionHealing',restored-base);
}

// All targets share one second of lifesteal. Store the remaining fraction
// so changing the rate or Max HP never grants a fresh allowance.
function corvusLifesteal(damage){
  if(!(damage>0)||!(player.hp>0)||!(player.maxHp>0))return;
  const ready=player.drainReady??1;
  if(ready<=0)return;
  const rate=corvusLifestealRate();
  const cap=player.maxHp*rate;
  const heal=Math.min(ready*cap,damage*rate);
  player.drainReady=Math.max(0,ready-heal/cap);
  // A single feedback burst covers a volley. HP and metrics update on every hit.
  const quiet=player.orbitTime<player.nextDrainFx;
  if(!quiet)player.nextDrainFx=player.orbitTime+.25;
  recoverCorvus(heal,quiet);
}

// Only a connecting combo finisher can spend a Perfect Counter. Its
// delayed phantoms share the same cap, even if another swing starts.
function finisherBudget(){
  const empowered=player.siphonTime>0;
  player.siphonTime=0;
  player.reapCooldown=1;
  const budget={id:++player.corvusSerial,rate:empowered?.16:.08,
    left:player.maxHp*(empowered?.04:.02),life:.55};
  player.swingHeals.push(budget);
  return budget;
}
function siphonStrike(budget,damage,phantom=false){
  if(!budget||damage<=0||budget.left<=0)return;
  const heal=Math.min(budget.left,damage*budget.rate*(phantom?.3:1));
  budget.left-=heal;
  recoverCorvus(heal);
}
function edgePower(base,outer){
  return outer?base*1.25+(player.path==='Dread Reaper'?.45:0):base;
}
function slashArc(origin,swing,kind,hit=applyDamage){
  const {radius,angle,power,sign,third}=swing;
  const phantom=kind==='phantom',primary=kind==='primary';
  // Only staggered Side Cannon follow-ups need a direction for Homing
  // Guidance. All main swings and the synchronized third hit are circular.
  const directional=phantom&&!third;
  const half=directional?Math.PI*.42:Math.PI;
  const tag=primary?'REAPING CRESCENT':phantom?'PHANTOM SCYTHE':kind==='echo'?'REAPING CRESCENT':'SHADOW SLASH';
  const powerScale=phantom ? .25 : kind==='shadow' ? .8 : 1;
  let damage=0,edgeHit=false;
  liveTargets(origin,radius,t=>{
    const d=dist(origin,t);
    if(d>radius)return;
    if(directional&&Math.cos(Math.atan2(t.y-origin.y,t.x-origin.x)-angle)<Math.cos(half))return;
    const outer=d>=scytheEdge();
    // Apply the secondary hit penalty once, including the edge bonus.
    const amount=edgePower(power,outer)*powerScale*(t===swing.target ? 1 : .75);
    const dealt=scytheHit(t,amount,tag,primary,hit);
    // Only the real basic swing applies Brand, after its damage resolves.
    if(primary&&dealt>0&&t.hp>0)brandTarget(t);
    damage+=dealt;
    if(outer&&dealt>0)edgeHit=true;
    if(primary&&player.blackTide&&t!==blackHole&&!t.isBoss&&!t.isMiniBoss&&d>0){
      const pull=Math.min(24,Math.max(0,radius*.84-d));
      t.x+=(t.x-origin.x)*pull/d;
      t.y+=(t.y-origin.y)*pull/d;
    }
  });
  corvusField('reapingArc',origin,phantom?.21:third?.38:.32,radius,{angle,half,sign,kind,third,edge:scytheEdge()});
  if(primary&&third&&damage>0&&!(player.reapCooldown>0)){
    const budget=finisherBudget();
    swing.budget=budget.id;
    player.orbitBudget=budget.id;
    siphonStrike(budget,damage);
  }else if(phantom&&swing.budget){
    siphonStrike(player.swingHeals.find(b=>b.id===swing.budget),damage,true);
  }
  if(primary&&edgeHit){
    if(player.pinion)addEnergy(2);
    if(third)gainCrow(player.path==='Dread Reaper'?2:1);
  }
}
function reapCrescent(target,angle,hit,echo=false){
  const step=(player.swingCount+(echo?2:0))%3;
  const third=step===2;
  // Delayed repeats keep the original target even if the pilot changes aim.
  const swing={target,radius:scytheReach(),angle,sign:step===1?-1:1,
    power:[.95,1.05,1.65][step],third};
  if(echo){
    slashArc(player,swing,'echo',hit);
    return;
  }
  player.lastSlashPower=swing.power;
  player.wingTime=.38;
  // Spend only the flock ready before the swing. Its own edge reward
  // starts the next flock, but the fresh Brands guide this one.
  const spent=target&&player.crows===crowCap()?player.crows:0;
  if(spent){
    const matriarch=player.path==='Raven Matriarch';
    player.crows=matriarch&&player.ascension>=15?2:0;
    if(matriarch)player.murderTime=.57;
  }
  if(target)player.swingCount++;
  player.orbitBudget=null;
  slashArc(player,swing,'primary');
  if(spent)retribution(target,spent);
  if(!target)return;
  if(third&&player.path==='Dread Reaper'&&player.ascension>=15)
    corvusField('repeatCut',player,.32,swing.radius,{...swing,kind:'shadow'});
  if(third&&player.voidWeaponPassive==='funeral-eclipse')
    corvusField('shadowCrescent',player,.84,swing.radius+60,{angle,serial:++player.corvusSerial});
  if(player.sovereign>0)return;
  for(let i=0;i<2*player.sideCannons;i++){
    const offset=(i%2?1:-1)*(i<2?.42:.86);
    corvusField('repeatCut',player,third?.14:.085+i*.055,swing.radius,
      {...swing,kind:'phantom',angle:angle+offset,sign:i%2?1:-1});
  }
}

function castNevermore(){
  const owned=equippedExclusives().size;
  player.sovereign=owned>=8?10:8;
  player.lastOmen=owned>=11;
  player.orbitPhase=0;
  player.huntTimers=[.15,.65];
  player.royalPower=1+ultLevel*.18;
  const power=(4.5+.9*player.crows)*player.royalPower;
  player.crows=0;
  const radius=scytheReach(),wave=++player.corvusSerial;
  player.royalWave=wave;
  player.royalDiveIn=.7;
  // Acquire before the burst. Draw the brood above the opening rift.
  const flock=crowTargets(null,true);
  liveTargets(player,radius,t=>{
    triggerRoyalStrike(t,wave);
    applyDamage(t,player.damage*power,core.color,false,'NEVERMORE');
  });
  corvusField('ravenRise',player,.78,radius);
  diveCrows(flock,crowCap(),.6,'nevermore',wave);
  if(player.sunless)gainCrow(2);
  notify('NEVERMORE · RIFT SOVEREIGN');
}
// Keep the opening wave ID throughout the cast. Later arrivals can earn
// a finisher, but existing targets cannot repeat it or refund energy again.
function sustainNevermore(dt){
  player.royalDiveIn=(player.royalDiveIn??.7)-dt;
  if(player.royalDiveIn>1e-9)return;
  const flock=crowTargets(null,true);
  if(!flock.length){
    // Retry soon without banking a volley while the room is empty.
    player.royalDiveIn=.1;
    return;
  }
  // Older mid-cast checkpoints have no stored wave ID.
  player.royalWave??=++player.corvusSerial;
  const wave=player.royalWave;
  const target=flock.find(t=>ravenBrandStacks(t)&&t.royalStrike!==wave)||flock[0];
  diveCrows([target],1,.6,'nevermore',wave);
  player.royalDiveIn+=1;
}
function endNevermore(radius){
  player.sovereign=0;
  liveTargets(player,radius,t=>scytheHit(t,3*player.royalPower,'NEVERMORE FINISH'));
  corvusField('greatScythe',player,.38,radius,{wave:player.royalWave});
  if(player.lastOmen)corvusField('lastOmen',player,.28,radius);
  if(player.requiem)gainCrow(2);
  sfx('guard_break');
}
function orbitScythes(dt){
  const count=player.sideCannons*2;
  if(!count)return;
  const budget=player.orbitBudget&&player.swingHeals.find(b=>b.id===player.orbitBudget);
  player.orbitPhase+=dt*3.4;
  let damage=0;
  for(let i=0;i<count;i++){
    const angle=player.orbitPhase+Math.PI*2*i/count;
    const blade={x:player.x+Math.cos(angle)*148,y:player.y+Math.sin(angle)*148};
    liveTargets(blade,34,t=>{
      const contacts=t.phantomContacts??=[];
      if(contacts[i]>player.orbitTime)return;
      contacts[i]=player.orbitTime+.48;
      damage+=scytheHit(t,(player.lastSlashPower||.95)*.25,'PHANTOM SCYTHE');
    });
  }
  siphonStrike(budget,damage,true);
}
function tickCorvus(dt){
  for(const t of enemies)if(t!==blackHole)tickRavenBrand(t,dt);
  if(blackHole)tickRavenBrand(blackHole,dt);
  player.orbitTime+=dt;
  player.drainReady=Math.min(1,(player.drainReady??1)+dt);
  for(const key of ['veilWindow','counterFlash','wingTime','murderTime','siphonTime','reapCooldown'])
    if(player[key]>0)player[key]=player[key]<=dt+1e-9?0:player[key]-dt;
  if(player.skillActive>0&&player.skillActive<=dt+1e-9){
    player.skillActive=Math.min(player.skillActive,dt);
    if(player.vigil)areaStrike(player,core.range,1.2,'VIGIL');
  }
  for(const budget of player.swingHeals)budget.life-=dt;
  while(player.swingHeals[0]?.life<=0)player.swingHeals.shift();
  if(!(player.sovereign>0))return;
  const radius=scytheReach();
  orbitScythes(dt);
  if(player.sovereign>dt)sustainNevermore(dt);
  if(player.ascension>=20){
    let prior=null;
    for(let i=0;i<2;i++){
      if((player.huntTimers[i]-=dt)>0)continue;
      const target=getPriorityTarget(player,radius,[prior])||nearestTarget(radius);
      if(!target)continue;
      prior=target;
      player.huntTimers[i]=1.2;
      scytheHit(target,1,'SOVEREIGN SCYTHE');
      corvusField('hunterCut',target,.25,54,{side:i?1:-1});
    }
  }
  player.sovereign-=dt;
  if(player.sovereign<=1e-8)endNevermore(radius);
}

// Sweep the complete distance crossed this frame, including a reversal.
// A target may be hit once on each leg, even at the turnaround point.
function advanceCrescent(f,previousLife){
  const progress=life=>Math.max(0,Math.min(2,2*(1-life/f.max)));
  const from=progress(previousLife),to=progress(f.life);
  const distance=u=>f.radius*(1-Math.abs(u-1));
  const dx=Math.cos(f.angle),dy=Math.sin(f.angle);
  for(let leg=0;leg<=1;leg++){
    const lo=Math.max(leg,from),hi=Math.min(leg+1,to);
    if(hi<=lo)continue;
    const ax=f.x+distance(lo)*dx,ay=f.y+distance(lo)*dy;
    const bx=f.x+distance(hi)*dx,by=f.y+distance(hi)*dy;
    const key=leg?'crescentBack':'crescentOut';
    liveTargets(f,f.radius+25,t=>{
      if(t[key]===f.serial||pointSegmentDistance(t.x,t.y,ax,ay,bx,by)>25+(t.r||0))return;
      t[key]=f.serial;
      applyDamage(t,player.damage*.9,core.color,false,'SHADOW CRESCENT');
    });
  }
}
function stepCorvusField(f,dt,previousLife){
  const ends=previousLife>0&&f.life<=0;
  if(f.type==='shadowCrescent')advanceCrescent(f,previousLife);
  if(f.type==='featherstep'){
    liveTargets(f,110,t=>{
      if(t.featherSerial===f.serial||pointSegmentDistance(t.x,t.y,f.x,f.y,f.tx,f.ty)>f.radius+(t.r||0))return;
      t.featherSerial=f.serial;
      applyDamage(t,player.damage*.65,core.color,false,'RIFTSTEP');
    });
  }
  // Normal finishers follow a new target if a dive kills the first.
  // Q finishers stay on their own marked position, including after death.
  if(f.type==='crowDive'||f.type==='retribution'){
    if(!(f.target?.hp>0)||f.target.inactive||f.target.dead){
      if(f.wave&&f.type==='retribution')f.target=null;
      else if(f.type==='retribution'||f.flockIndex!=null){
        const choices=crowTargets(null,!!f.wave);
        f.target=choices.length?choices[(f.flockIndex||0)%choices.length]:null;
      }else f.target=nearestTarget(CORE_TARGET_RANGE);
    }
    if(f.target&&f.tx!==undefined){f.tx=f.target.x;f.ty=f.target.y;}
    if(f.type==='retribution'&&f.target){
      f.x=f.target.x;
      f.y=f.target.y;
      if(!f.wave){
        f.stacks=ravenBrandStacks(f.target);
        f.radius=retributionRadius(f.stacks);
      }
    }
  }
  if(!ends)return;
  switch(f.type){
    case 'repeatCut': {
      if(f.kind==='phantom'&&player.homingProjectiles&&!f.third){
        const target=nearestTarget(f.radius);
        if(target)f.angle=Math.atan2(target.y-player.y,target.x-player.x);
      }
      slashArc(f.kind==='phantom'?player:f,f,f.kind);
      break;
    }
    case 'crowDive':
      landCrow(f);
      break;
    case 'retribution':
      if(!f.target&&!f.wave)break;
      hitRetributionArea(f);
      corvusField('greatScythe',f,.38,f.radius,{wave:f.wave});
      if(player.ascension>=5)corvusField('shadowField',f,3,f.radius);
      if(player.voidWeaponPassive==='funeral-eclipse')corvusField('execution',f,.16,f.radius,{wave:f.wave});
      break;
    case 'execution':
      hitRetributionArea(f,true);
      corvusField('hunterCut',f,.25,f.radius,{side:-1});
      break;
    case 'lastOmen':
      diveCrows([nearestTarget(CORE_TARGET_RANGE)],5,1);
      break;
  }
}
